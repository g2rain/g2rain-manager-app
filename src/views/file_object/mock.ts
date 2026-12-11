/**
 * 文件库相关 Mock 数据
 */

import type { AxiosRequestConfig } from 'axios';
import type { Result } from '@g2rain/http';
import { mockManager, type MockDataMap } from '@runtime/http';
import Mock from 'mockjs';

/**
 * 生成符合 Result 格式的响应
 */
function createResult<T>(data: T, status: number = 200): Result<T> {
  // 先使用 Mock.mock 生成元数据，然后直接设置 data，避免 data 被 mock 处理
  const result = Mock.mock({
    requestId: '@guid',
    requestTime: '@datetime("yyyy-MM-dd HH:mm:ss")',
    status,
    errorCode: status === 200 ? '' : '@word(5,10)',
    errorMessage: status === 200 ? '' : '@cword(5,15)',
  }) as Result<T>;
  
  // 直接设置 data，不经过 Mock.mock 处理
  result.data = data;
  
  return result;
}

/**
 * 生成符合 FileObject 类型的 Mock 数据模板
 */
function getFileObjectTemplate(overrides: Partial<any> = {}): any {
  return {
    'id|+1': 1,
        'organId': '@integer(1, 100)',
            'userId': '@integer(1, 100)',
            'fileKey|1': ['@word(3,10)', '@word(3,10)'],
            'name|1': ['@word(3,10)', '@word(3,10)'],
            'contentType|1': ['@word(3,10)', '@word(3,10)'],
            'size': '@integer(1, 100)',
            'sha256|1': ['@word(3,10)', '@word(3,10)'],
            'storage|1': ['@word(3,10)', '@word(3,10)'],
            'storagePath|1': ['@word(3,10)', '@word(3,10)'],
            'publicFlag': '@integer(1, 100)',
            'source|1': ['@word(3,10)', '@word(3,10)'],
        version: '@integer(1, 100)',
    createTime: '@datetime("yyyy-MM-dd HH:mm:ss")',
    updateTime: '@datetime("yyyy-MM-dd HH:mm:ss")',
    ...overrides,
  };
}

/**
 * 文件库相关的 Mock 数据映射
 */
export const FileObjectMockDataMap: MockDataMap = {
  // GET /file_object - 根据条件查询列表
  '/file_object': (config: AxiosRequestConfig) => {
    const query = config.params || {};
    const organId = query?.organId;
    const userId = query?.userId;
    const fileKey = query?.fileKey;
    const name = query?.name;
    const contentType = query?.contentType;
    const size = query?.size;
    const sha256 = query?.sha256;
    const storage = query?.storage;
    const storagePath = query?.storagePath;
    const publicFlag = query?.publicFlag;
    const source = query?.source;

    const count = 15;

    const list: any[] = [];
    for (let i = 0; i < count; i++) {
      const item = Mock.mock(
        getFileObjectTemplate({
          id: i + 1,
        }),
      );
      list.push(item);
    }

    let filteredList = list;
    if (organId) {
      filteredList = filteredList.filter((item: any) => {
                return item.organId === organId;
              });
    }
    if (userId) {
      filteredList = filteredList.filter((item: any) => {
                return item.userId === userId;
              });
    }
    if (fileKey) {
      filteredList = filteredList.filter((item: any) => {
                return item.fileKey && item.fileKey.includes(fileKey);
              });
    }
    if (name) {
      filteredList = filteredList.filter((item: any) => {
                return item.name && item.name.includes(name);
              });
    }
    if (contentType) {
      filteredList = filteredList.filter((item: any) => {
                return item.contentType && item.contentType.includes(contentType);
              });
    }
    if (size) {
      filteredList = filteredList.filter((item: any) => {
                return item.size === size;
              });
    }
    if (sha256) {
      filteredList = filteredList.filter((item: any) => {
                return item.sha256 && item.sha256.includes(sha256);
              });
    }
    if (storage) {
      filteredList = filteredList.filter((item: any) => {
                return item.storage && item.storage.includes(storage);
              });
    }
    if (storagePath) {
      filteredList = filteredList.filter((item: any) => {
                return item.storagePath && item.storagePath.includes(storagePath);
              });
    }
    if (publicFlag) {
      filteredList = filteredList.filter((item: any) => {
                return item.publicFlag === publicFlag;
              });
    }
    if (source) {
      filteredList = filteredList.filter((item: any) => {
                return item.source && item.source.includes(source);
              });
    }

    return createResult(filteredList);
  },

  // GET /file_object/list - 根据条件查询列表（兼容接口）
  '/file_object/list': (config: AxiosRequestConfig) => {
    const query = config.params || {};
    const organId = query?.organId;
    const userId = query?.userId;
    const fileKey = query?.fileKey;
    const name = query?.name;
    const contentType = query?.contentType;
    const size = query?.size;
    const sha256 = query?.sha256;
    const storage = query?.storage;
    const storagePath = query?.storagePath;
    const publicFlag = query?.publicFlag;
    const source = query?.source;

    const count = 15;

    const list: any[] = [];
    for (let i = 0; i < count; i++) {
      const item = Mock.mock(
        getFileObjectTemplate({
          id: i + 1,
        }),
      );
      list.push(item);
    }

    let filteredList = list;
    if (organId) {
      filteredList = filteredList.filter((item: any) => {
                return item.organId === organId;
              });
    }
    if (userId) {
      filteredList = filteredList.filter((item: any) => {
                return item.userId === userId;
              });
    }
    if (fileKey) {
      filteredList = filteredList.filter((item: any) => {
                return item.fileKey && item.fileKey.includes(fileKey);
              });
    }
    if (name) {
      filteredList = filteredList.filter((item: any) => {
                return item.name && item.name.includes(name);
              });
    }
    if (contentType) {
      filteredList = filteredList.filter((item: any) => {
                return item.contentType && item.contentType.includes(contentType);
              });
    }
    if (size) {
      filteredList = filteredList.filter((item: any) => {
                return item.size === size;
              });
    }
    if (sha256) {
      filteredList = filteredList.filter((item: any) => {
                return item.sha256 && item.sha256.includes(sha256);
              });
    }
    if (storage) {
      filteredList = filteredList.filter((item: any) => {
                return item.storage && item.storage.includes(storage);
              });
    }
    if (storagePath) {
      filteredList = filteredList.filter((item: any) => {
                return item.storagePath && item.storagePath.includes(storagePath);
              });
    }
    if (publicFlag) {
      filteredList = filteredList.filter((item: any) => {
                return item.publicFlag === publicFlag;
              });
    }
    if (source) {
      filteredList = filteredList.filter((item: any) => {
                return item.source && item.source.includes(source);
              });
    }

    return createResult(filteredList);
  },

  // GET /file_object/page - 根据条件分页查询
  '/file_object/page': (config: AxiosRequestConfig) => {
    const query = config.params || {};
    const pageNum = parseInt(query?.pageNum || query?.page || '1', 10);
    const pageSize = parseInt(query?.pageSize || query?.size || '10', 10);
    const organId = query?.query?.organId || query?.organId;
    const userId = query?.query?.userId || query?.userId;
    const fileKey = query?.query?.fileKey || query?.fileKey;
    const name = query?.query?.name || query?.name;
    const contentType = query?.query?.contentType || query?.contentType;
    const size = query?.query?.size || query?.size;
    const sha256 = query?.query?.sha256 || query?.sha256;
    const storage = query?.query?.storage || query?.storage;
    const storagePath = query?.query?.storagePath || query?.storagePath;
    const publicFlag = query?.query?.publicFlag || query?.publicFlag;
    const source = query?.query?.source || query?.source;

    const total = 50;
    const count = Math.min(pageSize, total - (pageNum - 1) * pageSize);
    const template: any = {
      [`records|${count}`]: [getFileObjectTemplate()],
    };

    const result = Mock.mock(template);

    // 计算总页数
    const totalPages = Math.ceil(total / pageSize);

    const pageData = {
      pageNum,
      pageSize,
      total,
      totalPages,
      records: result.records,
    };

    return createResult(pageData);
  },

  // POST /file_object/save - 保存（新增或更新）
  '/file_object/save': (config: AxiosRequestConfig) => {
    const payload = config.data || {};
    const isUpdate = payload.id !== undefined && payload.id !== null;
    
    // 如果是更新，使用传入的 id；如果是新增，生成新 id
    const id = isUpdate ? payload.id : Mock.Random.integer(1000, 9999);
    
    // 生成完整的文件库数据
    const FileObjectItem = Mock.mock(
      getFileObjectTemplate({
        id,
        organId: payload.organId !== undefined ? payload.organId : '@integer(1, 100)',
        userId: payload.userId !== undefined ? payload.userId : null,
        fileKey: payload.fileKey !== undefined ? payload.fileKey : '@word(3,10)',
        name: payload.name !== undefined ? payload.name : '@word(3,10)',
        contentType: payload.contentType !== undefined ? payload.contentType : '@word(3,10)',
        size: payload.size !== undefined ? payload.size : '@integer(1, 100)',
        sha256: payload.sha256 !== undefined ? payload.sha256 : '@word(3,10)',
        storage: payload.storage !== undefined ? payload.storage : '@word(3,10)',
        storagePath: payload.storagePath !== undefined ? payload.storagePath : '@word(3,10)',
        publicFlag: payload.publicFlag !== undefined ? payload.publicFlag : '@integer(1, 100)',
        source: payload.source !== undefined ? payload.source : '@word(3,10)',
        updateTime: '@datetime("yyyy-MM-dd HH:mm:ss")',
        createTime: isUpdate ? '@datetime("yyyy-MM-dd HH:mm:ss")' : '@datetime("yyyy-MM-dd HH:mm:ss")',
      }),
    );
    
    return createResult(FileObjectItem);
  },

  // DELETE /file_object/:id - 删除
  '/file_object/:id': (config: AxiosRequestConfig) => {
    const deletedRows = 1;
    return createResult(deletedRows);
  },
};

// 模块加载时自动注册到 mockManager
mockManager.registerAll(FileObjectMockDataMap);

