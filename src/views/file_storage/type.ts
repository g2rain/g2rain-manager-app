/**
 * 租户存储配置相关类型定义（g2rain-basis /file_storage）
 */

import type { BaseSelectListDto, BaseVo } from '@platform/types/api.type';

/** 存储类型（file_storage.type） */
export enum StorageType {
  LOCAL = 'LOCAL',
}

/** 存储状态 */
export enum StorageStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

/**
 * 租户存储配置
 */
export interface FileStorage extends BaseVo {
  organId: number;
  organName?: string;
  name: string;
  type: string;
  config: string;
  status: string;
  description: string;
}

/**
 * 用于创建 / 更新时提交的负载（不包含审计字段）
 */
export interface FileStoragePayload {
  id?: number;
  organId?: number;
  name?: string;
  type?: string;
  config?: string;
  status?: string;
  description?: string;
}

/**
 * 租户存储配置查询条件
 */
export interface FileStorageQuery extends BaseSelectListDto {
  organId?: number;
  name?: string;
  type?: string;
  status?: string;
  description?: string;
}
