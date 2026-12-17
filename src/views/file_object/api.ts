/**
 * 文件库 API（g2rain-basis /file_object）。
 * 页面上传统一走分片上传：大文件不受单次上传上限限制，分片失败时按已传分片续传。
 */

import { getHttpClient } from '@runtime/http';
import type { PageData, PageSelectListDto } from '@platform/types/api.type';
import type {
  FileObject,
  FileObjectQuery,
  FilePart,
  FileTransferResult,
  FileUploadInit,
  FileUploadOptions,
} from './type';

const BASE = '/basis/file_object';
const MULTIPART_HEADERS = { 'Content-Type': 'multipart/form-data' };
/** 单个分片失败后的续传次数 */
const PART_RETRIES = 2;

const http = () => getHttpClient('default');

export class FileObjectApi {
  static async page(params: FileObjectQuery & PageSelectListDto): Promise<PageData<FileObject>> {
    const res = await http().get<PageData<FileObject>>(`${BASE}/page`, params);
    return res.data;
  }

  /** 分片上传整个文件，返回落库后的记录 */
  static async upload(file: File, options: FileUploadOptions): Promise<FileObject> {
    const init = await FileObjectApi.initiate(file, options.organId, options.storageId);
    try {
      await FileObjectApi.uploadParts(file, init, options.onProgress);
    } catch (error) {
      await FileObjectApi.abort(init.uploadToken).catch(() => undefined);
      throw error;
    }
    const res = await http().post<FileObject>(`${BASE}/multipart/complete`, {
      uploadToken: init.uploadToken,
      publicFlag: options.publicFlag,
    });
    return res.data;
  }

  static async transfer(fileIds: number[], storageId: number): Promise<FileTransferResult[]> {
    const res = await http().post<FileTransferResult[]>(`${BASE}/transfer`, { fileIds, storageId });
    return res.data ?? [];
  }

  static async publish(id: number): Promise<string> {
    const res = await http().post<string>(`${BASE}/${id}/publish`);
    return res.data;
  }

  static async unpublish(id: number): Promise<void> {
    await http().post(`${BASE}/${id}/unpublish`);
  }

  static async rename(id: number, name: string): Promise<void> {
    await http().post(`${BASE}/${id}/rename`, { name });
  }

  static async remove(id: number): Promise<void> {
    await http().delete(`${BASE}/${id}`);
  }

  /** 按 ID 取文件内容（走登录态与机构隔离），供预览与下载 */
  static async content(id: number): Promise<Blob> {
    const res = await http().get<Blob>(`${BASE}/${id}/content`, undefined, { responseType: 'blob' });
    // 二进制响应不是统一包，客户端原样返回 Blob
    return res as unknown as Blob;
  }

  private static async initiate(file: File, organId: number | undefined, storageId: number): Promise<FileUploadInit> {
    const res = await http().post<FileUploadInit>(`${BASE}/multipart/initiate`, {
      name: file.name,
      size: file.size,
      organId,
      storageId,
    });
    return res.data;
  }

  /** 顺序上传缺失的分片；某片失败时重新列举已传分片再续传 */
  private static async uploadParts(
    file: File,
    init: FileUploadInit,
    onProgress?: (percent: number) => void,
  ): Promise<void> {
    const total = Math.max(1, Math.ceil(file.size / init.partSize));
    let done = new Set<number>();
    for (let attempt = 0; attempt <= PART_RETRIES; attempt++) {
      try {
        for (let partNumber = 1; partNumber <= total; partNumber++) {
          if (done.has(partNumber)) continue;
          const start = (partNumber - 1) * init.partSize;
          await FileObjectApi.uploadPart(init.uploadToken, partNumber, file.slice(start, start + init.partSize));
          done.add(partNumber);
          onProgress?.(Math.round((done.size / total) * 100));
        }
        return;
      } catch (error) {
        if (attempt === PART_RETRIES) throw error;
        const parts = await FileObjectApi.listParts(init.uploadToken);
        done = new Set(parts.map((part) => part.partNumber));
      }
    }
  }

  private static async uploadPart(uploadToken: string, partNumber: number, blob: Blob): Promise<void> {
    const form = new FormData();
    form.append('uploadToken', uploadToken);
    form.append('partNumber', String(partNumber));
    form.append('file', blob);
    await http().post(`${BASE}/multipart/part`, form, { headers: MULTIPART_HEADERS });
  }

  private static async listParts(uploadToken: string): Promise<FilePart[]> {
    const res = await http().get<FilePart[]>(`${BASE}/multipart/parts`, { uploadToken });
    return res.data ?? [];
  }

  private static async abort(uploadToken: string): Promise<void> {
    await http().post(`${BASE}/multipart/abort`, undefined, { params: { uploadToken } });
  }
}
