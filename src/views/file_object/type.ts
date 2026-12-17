/**
 * 文件库相关类型定义（g2rain-basis /file_object）
 */

import type { BaseSelectListDto, BaseVo } from '@platform/types/api.type';

/** 文件来源（file_object.source） */
export enum FileSource {
  UPLOAD = 'UPLOAD',
  GENERATED = 'GENERATED',
}

/** 保留方式（file_object.retention） */
export enum FileRetention {
  TRANSIENT = 'TRANSIENT',
  PERSISTENT = 'PERSISTENT',
}

/** 文件库记录 */
export interface FileObject extends BaseVo {
  organId: number;
  organName?: string;
  fileKey: string;
  name: string;
  contentType: string;
  size: number;
  sha256: string;
  storageId?: number | null;
  retention: string;
  expireTime?: string | null;
  publicFlag: number;
  source: string;
}

/** 文件库查询条件 */
export interface FileObjectQuery extends BaseSelectListDto {
  organId?: number;
  name?: string;
  publicFlag?: number;
  source?: string;
  retention?: string;
  storageId?: number;
}

/** 分片上传初始化结果 */
export interface FileUploadInit {
  uploadToken: string;
  partSize: number;
}

/** 已上传的分片 */
export interface FilePart {
  partNumber: number;
  size: number;
}

/** 上传选项 */
export interface FileUploadOptions {
  organId?: number;
  storageId: number;
  publicFlag: number;
  /** 进度回调，取值 0–100 */
  onProgress?: (percent: number) => void;
}

/** 转存结果 */
export interface FileTransferResult {
  fileId: number;
  transferred: boolean;
}
