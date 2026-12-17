/**
 * 租户存储配置 API（g2rain-basis /file_storage）
 */

import { getHttpClient } from '@runtime/http';
import type { FileStorage, FileStoragePayload, FileStorageQuery } from './type';
import type { PageData, PageSelectListDto } from '@platform/types/api.type';

const BASE = '/basis/file_storage';

const http = () => getHttpClient('default');

export class FileStorageApi {
  static async list(params?: FileStorageQuery): Promise<FileStorage[]> {
    const res = await http().get<FileStorage[]>(`${BASE}/list`, params);
    return res.data || [];
  }

  static async page(params: FileStorageQuery & PageSelectListDto): Promise<PageData<FileStorage>> {
    const res = await http().get<PageData<FileStorage>>(`${BASE}/page`, params);
    return res.data;
  }

  static async getById(id: number): Promise<FileStorage> {
    const res = await http().get<FileStorage>(`${BASE}/${id}`);
    return res.data;
  }

  static async save(payload: FileStoragePayload): Promise<FileStorage> {
    const res = await http().post<FileStorage>(`${BASE}/save`, payload);
    return res.data;
  }

  /** 只改状态：走生成的 edit 接口 */
  static async updateStatus(id: number, status: string): Promise<void> {
    await http().post(`${BASE}/edit`, { id, status });
  }

  static async remove(id: number): Promise<void> {
    await http().delete(`${BASE}/${id}`);
  }
}
