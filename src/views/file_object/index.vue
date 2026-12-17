<template>
  <div class="file_object-page">
    <el-card class="file_object-page__search" shadow="never">
      <QueryForm ref="queryFormRef" v-model="baseQueryForm" @search="handleSearch">
        <el-form-item :label="$t('G2_FIELD_ORGAN', '所属机构')">
          <OrganSelect v-model="queryForm.organId" :placeholder="$t('G2_PH_ORGAN', '请选择所属机构')" width="200px" />
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_NAME', '文件名')">
          <el-input v-model="queryForm.name" :placeholder="$t('MG_FILE_PH_NAME', '请输入文件名')" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_SOURCE', '来源')">
          <el-select v-model="queryForm.source" :placeholder="$t('MG_FILE_PH_SOURCE', '请选择来源')" clearable style="width: 140px">
            <el-option v-for="option in sourceOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_RETENTION', '保留方式')">
          <el-select v-model="queryForm.retention" :placeholder="$t('MG_FILE_PH_RETENTION', '请选择保留方式')" clearable style="width: 140px">
            <el-option v-for="option in retentionOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_STORAGE', '所在存储')">
          <el-select
            v-model="queryForm.storageId"
            :placeholder="$t('MG_FILE_PH_STORAGE', '请选择存储')"
            clearable
            filterable
            style="width: 180px"
          >
            <el-option v-for="option in queryStorageOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_PUBLIC', '公开')">
          <el-select v-model="queryForm.publicFlag" :placeholder="$t('MG_FILE_PH_PUBLIC', '请选择')" clearable style="width: 120px">
            <el-option :label="$t('MG_FILE_PUBLIC_YES', '已公开')" :value="PUBLIC_YES" />
            <el-option :label="$t('MG_FILE_PUBLIC_NO', '未公开')" :value="PUBLIC_NO" />
          </el-select>
        </el-form-item>
        <template #actions>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">{{ $t('G2_BTN_QUERY', '查询') }}</el-button>
            <el-button @click="handleReset">{{ $t('G2_BTN_RESET', '重置') }}</el-button>
          </el-form-item>
        </template>
      </QueryForm>
    </el-card>

    <div class="file_object-page__header">
      <h2>{{ $t('MG_FILE_TITLE', '文件库') }}</h2>
      <div class="file_object-page__header-actions">
        <el-button v-permission="'file_object:transfer'" :disabled="!selectedRows.length" @click="openBatchTransfer">
          {{ $t('MG_FILE_BTN_BATCH_TRANSFER', '批量转存') }}
        </el-button>
        <el-button type="primary" v-permission="'file_object:upload'" @click="openUpload">
          {{ $t('MG_FILE_BTN_UPLOAD', '上传文件') }}
        </el-button>
      </div>
    </div>

    <SortableTable
      :data="tableData"
      border
      stripe
      style="width: 100%"
      :enable-multi-sort="true"
      @sort-change="handleSortChange"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="48" />
      <el-table-column :label="$t('G2_FIELD_ORGAN', '所属机构')" width="140">
        <template #default="{ row }">{{ row.organName || row.organId }}</template>
      </el-table-column>
      <el-table-column prop="name" :label="$t('MG_FILE_FIELD_NAME', '文件名')" min-width="220" show-overflow-tooltip />
      <el-table-column :label="$t('MG_FILE_FIELD_STORAGE', '所在存储')" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ storageLabel(row) }}</template>
      </el-table-column>
      <el-table-column :label="$t('MG_FILE_FIELD_RETENTION', '保留方式')" width="100">
        <template #default="{ row }">{{ retentionLabel(row.retention) }}</template>
      </el-table-column>
      <el-table-column :label="$t('MG_FILE_FIELD_EXPIRE', '到期时间')" width="180">
        <template #default="{ row }">{{ row.expireTime || '' }}</template>
      </el-table-column>
      <el-table-column prop="contentType" :label="$t('MG_FILE_FIELD_TYPE', '类型')" min-width="160" show-overflow-tooltip />
      <el-table-column :label="$t('MG_FILE_FIELD_SIZE', '大小')" width="110" align="right">
        <template #default="{ row }">{{ formatSize(row.size) }}</template>
      </el-table-column>
      <el-table-column :label="$t('MG_FILE_FIELD_SOURCE', '来源')" width="100">
        <template #default="{ row }">{{ sourceLabel(row.source) }}</template>
      </el-table-column>
      <el-table-column :label="$t('MG_FILE_FIELD_PUBLIC', '公开')" width="90">
        <template #default="{ row }">
          <el-switch
            v-permission="'file_object:publish'"
            :model-value="row.publicFlag === PUBLIC_YES"
            :before-change="() => togglePublic(row)"
          />
        </template>
      </el-table-column>
      <TableColumn prop="createTime" :label="$t('G2_FIELD_CREATE_TIME', '创建时间')" width="180" sortable="custom" />
      <el-table-column :label="$t('G2_FIELD_ACTION', '操作')" fixed="right" width="360">
        <template #default="{ row }">
          <el-button v-if="isPreviewable(row.contentType)" type="primary" link size="small" @click="preview(row)">
            {{ $t('MG_FILE_BTN_PREVIEW', '预览') }}
          </el-button>
          <el-button type="primary" link size="small" @click="download(row)">{{ $t('MG_FILE_BTN_DOWNLOAD', '下载') }}</el-button>
          <el-button
            v-if="row.retention === FileRetention.TRANSIENT"
            type="primary"
            v-permission="'file_object:transfer'"
            link
            size="small"
            @click="openTransfer([row])"
          >
            {{ $t('MG_FILE_BTN_TRANSFER', '转存') }}
          </el-button>
          <el-button v-if="row.publicFlag === PUBLIC_YES" type="primary" v-permission="'file_object:publish'" link size="small" @click="copyPublicUrl(row)">
            {{ $t('MG_FILE_BTN_COPY_URL', '复制公开地址') }}
          </el-button>
          <el-button type="primary" v-permission="'file_object:rename'" link size="small" @click="openRename(row)">
            {{ $t('MG_FILE_BTN_RENAME', '改名') }}
          </el-button>
          <el-button type="danger" v-permission="'file_object:delete'" link size="small" @click="handleDelete(row)">
            {{ $t('G2_BTN_DELETE', '删除') }}
          </el-button>
        </template>
        <template #header>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span>{{ $t('G2_FIELD_ACTION', '操作') }}</span>
            <SortManagerButton />
          </div>
        </template>
      </el-table-column>
    </SortableTable>

    <div class="file_object-page__pagination">
      <el-pagination
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 上传 -->
    <el-dialog v-model="uploadVisible" :title="$t('MG_FILE_BTN_UPLOAD', '上传文件')" width="560px" :close-on-click-modal="!uploading" :show-close="!uploading">
      <el-form label-width="100px">
        <el-form-item :label="$t('G2_FIELD_ORGAN', '所属机构')">
          <OrganSelect v-model="uploadForm.organId" :disabled="uploading" :placeholder="$t('G2_PH_ORGAN', '请选择所属机构')" width="100%" />
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_STORAGE', '所在存储')" required>
          <el-select
            v-model="uploadForm.storageId"
            :disabled="uploading || !uploadForm.organId"
            :placeholder="$t('MG_FILE_PH_STORAGE', '请选择存储')"
            filterable
            style="width: 100%"
          >
            <el-option v-for="option in uploadStorageOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_PUBLIC', '公开')">
          <el-switch v-model="uploadForm.public" :disabled="uploading" />
          <span class="file_object-page__hint">{{ $t('MG_FILE_TIP_PUBLIC', '公开后任何人凭公开地址都能访问') }}</span>
        </el-form-item>
        <el-form-item :label="$t('MG_FILE_FIELD_FILE', '文件')">
          <el-upload
            ref="uploadRef"
            class="file_object-page__upload"
            drag
            :auto-upload="false"
            :limit="1"
            :disabled="uploading"
            :on-change="handleFileChange"
            :on-remove="() => (uploadForm.file = null)"
            :on-exceed="handleFileExceed"
          >
            <div class="el-upload__text">{{ $t('MG_FILE_TIP_DROP', '拖拽文件到此处，或点击选择') }}</div>
          </el-upload>
          <el-progress v-if="uploading" :percentage="uploadPercent" class="file_object-page__progress" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button :disabled="uploading" @click="uploadVisible = false">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
          <el-button type="primary" :loading="uploading" :disabled="!uploadForm.file || !uploadForm.storageId" @click="submitUpload">
            {{ $t('MG_FILE_BTN_UPLOAD', '上传文件') }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 转存 -->
    <el-dialog v-model="transferVisible" :title="$t('MG_FILE_DLG_TRANSFER', '转存')" width="480px">
      <el-form label-width="100px">
        <el-form-item :label="$t('MG_FILE_FIELD_STORAGE', '所在存储')" required>
          <el-select
            v-model="transferForm.storageId"
            :placeholder="$t('MG_FILE_PH_STORAGE', '请选择存储')"
            filterable
            style="width: 100%"
          >
            <el-option v-for="option in transferStorageOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="transferVisible = false">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
          <el-button type="primary" :loading="transferring" :disabled="!transferForm.storageId" @click="submitTransfer">
            {{ $t('MG_FILE_BTN_TRANSFER', '转存') }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 改名 -->
    <el-dialog v-model="renameVisible" :title="$t('MG_FILE_BTN_RENAME', '改名')" width="480px">
      <el-form ref="renameFormRef" :model="renameForm" :rules="renameRules" label-width="80px" @submit.prevent>
        <el-form-item :label="$t('MG_FILE_FIELD_NAME', '文件名')" prop="name">
          <el-input v-model="renameForm.name" maxlength="255" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="renameVisible = false">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
          <el-button type="primary" @click="submitRename">{{ $t('G2_BTN_SAVE', '保存') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue';
import type { FormInstance, FormRules, UploadFile, UploadInstance, UploadRawFile } from 'element-plus';
import { ElMessageBox, ElMessage, genFileId } from 'element-plus';
import { t } from '@platform/i18n';
import type { BaseSelectListDto, PageSelectListDto } from '@platform/types/api.type';
import { SortableTable, TableColumn, SortManagerButton, QueryForm } from '@g2rain/ui';
import { OrganSelect } from '@g2rain/ui/platform';
import { FileObjectApi } from './api';
import { FileStorageApi } from '../file_storage/api';
import { FileRetention, FileSource, type FileObject, type FileObjectQuery } from './type';

const PUBLIC_YES = 1;
const PUBLIC_NO = 0;
const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
const ACTIVE = 'ACTIVE';

type StorageOption = { value: number; label: string };

/** 与后端返回规则一致：这些类型可内联预览，其余只提供下载 */
function isPreviewable(contentType: string): boolean {
  if (!contentType || contentType.startsWith('image/svg')) return false;
  return contentType.startsWith('image/')
    || contentType === 'application/pdf'
    || contentType.startsWith('audio/')
    || contentType.startsWith('video/');
}

function formatSize(size: number): string {
  let value = size;
  let unit = 0;
  while (value >= 1024 && unit < SIZE_UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${unit === 0 ? value : value.toFixed(1)} ${SIZE_UNITS[unit]}`;
}

const sourceOptions = [
  { value: FileSource.UPLOAD, label: t('MG_FILE_SOURCE_UPLOAD', '上传') },
  { value: FileSource.GENERATED, label: t('MG_FILE_SOURCE_GENERATED', '生成') },
];

const retentionOptions = [
  { value: FileRetention.TRANSIENT, label: t('MG_FILE_RETENTION_TRANSIENT', '暂存') },
  { value: FileRetention.PERSISTENT, label: t('MG_FILE_RETENTION_PERSISTENT', '持久') },
];

function sourceLabel(source: string): string {
  return sourceOptions.find((option) => option.value === source)?.label ?? source;
}

function retentionLabel(retention: string): string {
  return retentionOptions.find((option) => option.value === retention)?.label ?? retention;
}

// ---------------------------------------------------------------- 存储名称缓存（按机构拉一次）

const storageNameById = reactive<Record<number, string>>({});
const loadedOrganIds = new Set<number>();
const queryStorageOptions = ref<StorageOption[]>([]);
const uploadStorageOptions = ref<StorageOption[]>([]);
const transferStorageOptions = ref<StorageOption[]>([]);

async function loadActiveStorages(organId?: number): Promise<StorageOption[]> {
  const list = await FileStorageApi.list({
    organId,
    status: ACTIVE,
  });
  return list.map((item) => ({ value: item.id, label: item.name }));
}

async function ensureStorageNames(rows: FileObject[]) {
  const organIds = [...new Set(rows.map((row) => row.organId).filter(Boolean))];
  for (const organId of organIds) {
    if (loadedOrganIds.has(organId)) continue;
    const list = await FileStorageApi.list({ organId });
    for (const item of list) {
      storageNameById[item.id] = item.name;
    }
    loadedOrganIds.add(organId);
  }
}

function storageLabel(row: FileObject): string {
  if (!row.storageId) {
    return t('MG_FILE_STORAGE_WORKSPACE', '工作区');
  }
  return storageNameById[row.storageId] || String(row.storageId);
}

async function refreshQueryStorageOptions() {
  try {
    queryStorageOptions.value = await loadActiveStorages(queryForm.organId);
  } catch {
    queryStorageOptions.value = [];
  }
}

// ---------------------------------------------------------------- 列表

const queryFormRef = ref<InstanceType<typeof QueryForm> | null>(null);

const baseQueryForm = ref<BaseSelectListDto>({
  id: undefined,
  createTime: undefined,
  updateTime: undefined,
  sorts: undefined,
});

const queryForm = reactive({
  organId: undefined as number | undefined,
  name: '',
  source: '',
  retention: '',
  storageId: undefined as number | undefined,
  publicFlag: undefined as number | undefined,
});

const pagination = reactive({ pageNum: 1, pageSize: 10, total: 0 });
const tableData = ref<FileObject[]>([]);
const selectedRows = ref<FileObject[]>([]);

const loadData = async () => {
  try {
    const query = Object.fromEntries(
      Object.entries({ ...baseQueryForm.value, ...queryForm }).filter(([_, v]) => (v ?? '') !== '' && [v].flat().length),
    ) as FileObjectQuery;
    const pageData = await FileObjectApi.page({
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      ...query,
    } as PageSelectListDto & FileObjectQuery);
    tableData.value = pageData.records;
    pagination.total = pageData.total;
    selectedRows.value = [];
    await ensureStorageNames(pageData.records);
  } catch {
    // 请求失败已由 http 层统一提示
  }
};

const handleSortChange = (params: Record<string, string>) => {
  queryFormRef.value?.updateSorts(params);
};

const handleSelectionChange = (rows: FileObject[]) => {
  selectedRows.value = rows;
};

const handleSearch = () => {
  pagination.pageNum = 1;
  loadData();
};

const handleReset = () => {
  baseQueryForm.value.id = undefined;
  baseQueryForm.value.createTime = undefined;
  baseQueryForm.value.updateTime = undefined;
  queryForm.organId = undefined;
  queryForm.name = '';
  queryForm.source = '';
  queryForm.retention = '';
  queryForm.storageId = undefined;
  queryForm.publicFlag = undefined;
  pagination.pageNum = 1;
  loadData();
};

const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.pageNum = 1;
  loadData();
};

const handlePageChange = (page: number) => {
  pagination.pageNum = page;
  loadData();
};

watch(
  () => queryForm.organId,
  () => {
    queryForm.storageId = undefined;
    refreshQueryStorageOptions();
  },
);

// ---------------------------------------------------------------- 上传

const uploadRef = ref<UploadInstance | null>(null);
const uploadVisible = ref(false);
const uploading = ref(false);
const uploadPercent = ref(0);
const uploadForm = reactive({
  organId: undefined as number | undefined,
  storageId: undefined as number | undefined,
  public: false,
  file: null as File | null,
});

const openUpload = () => {
  uploadForm.organId = undefined;
  uploadForm.storageId = undefined;
  uploadForm.public = false;
  uploadForm.file = null;
  uploadPercent.value = 0;
  uploadStorageOptions.value = [];
  uploadRef.value?.clearFiles();
  uploadVisible.value = true;
};

watch(
  () => uploadForm.organId,
  async (organId) => {
    uploadForm.storageId = undefined;
    if (!organId) {
      uploadStorageOptions.value = [];
      return;
    }
    try {
      uploadStorageOptions.value = await loadActiveStorages(organId);
    } catch {
      uploadStorageOptions.value = [];
    }
  },
);

const handleFileChange = (file: UploadFile) => {
  uploadForm.file = file.raw ?? null;
};

/** 已选一个文件时再选，替换为新文件 */
const handleFileExceed = (files: File[]) => {
  const next = files[0] as UploadRawFile | undefined;
  if (!next) return;
  uploadRef.value?.clearFiles();
  next.uid = genFileId();
  uploadRef.value?.handleStart(next);
  uploadForm.file = next;
};

const submitUpload = async () => {
  const file = uploadForm.file;
  if (!file || !uploadForm.storageId) return;
  uploading.value = true;
  uploadPercent.value = 0;
  try {
    await FileObjectApi.upload(file, {
      organId: uploadForm.organId,
      storageId: uploadForm.storageId,
      publicFlag: uploadForm.public ? PUBLIC_YES : PUBLIC_NO,
      onProgress: (percent) => (uploadPercent.value = percent),
    });
    ElMessage.success(t('MG_FILE_MSG_UPLOAD_OK', '上传成功'));
    uploadVisible.value = false;
    pagination.pageNum = 1;
    await loadData();
  } catch {
    // 请求失败已由 http 层统一提示
  } finally {
    uploading.value = false;
  }
};

// ---------------------------------------------------------------- 转存

const transferVisible = ref(false);
const transferring = ref(false);
const transferForm = reactive({
  storageId: undefined as number | undefined,
  fileIds: [] as number[],
  organId: undefined as number | undefined,
});

const openBatchTransfer = () => {
  const transientRows = selectedRows.value.filter((row) => row.retention === FileRetention.TRANSIENT);
  if (!transientRows.length) {
    ElMessage.warning(t('MG_FILE_TIP_TRANSFER_NONE', '请勾选暂存文件后再转存'));
    return;
  }
  openTransfer(transientRows);
};

const openTransfer = async (rows: FileObject[]) => {
  const organIds = [...new Set(rows.map((row) => row.organId))];
  if (organIds.length !== 1) {
    ElMessage.warning(t('MG_FILE_TIP_TRANSFER_SAME_ORGAN', '批量转存的文件必须属于同一机构'));
    return;
  }
  const organId = organIds[0];
  transferForm.fileIds = rows.map((row) => row.id);
  transferForm.organId = organId;
  transferForm.storageId = undefined;
  try {
    transferStorageOptions.value = await loadActiveStorages(organId);
  } catch {
    transferStorageOptions.value = [];
  }
  transferVisible.value = true;
};

const submitTransfer = async () => {
  if (!transferForm.storageId || !transferForm.fileIds.length) return;
  transferring.value = true;
  try {
    const results = await FileObjectApi.transfer(transferForm.fileIds, transferForm.storageId);
    const count = results.filter((item) => item.transferred).length;
    ElMessage.success(t('MG_FILE_MSG_TRANSFER_OK', { count }, '已转存 {count} 个文件'));
    transferVisible.value = false;
    await loadData();
  } catch {
    // 请求失败已由 http 层统一提示
  } finally {
    transferring.value = false;
  }
};

// ---------------------------------------------------------------- 预览、下载、公开

const preview = async (row: FileObject) => {
  const blob = await FileObjectApi.content(row.id);
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  // 新窗口加载完成前不能立即释放
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

const download = async (row: FileObject) => {
  const blob = await FileObjectApi.content(row.id);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = row.name;
  anchor.click();
  URL.revokeObjectURL(url);
};

/** 开关切换前调用接口，成功后刷新该行 */
const togglePublic = async (row: FileObject): Promise<boolean> => {
  try {
    if (row.publicFlag === PUBLIC_YES) {
      await ElMessageBox.confirm(
        t('MG_FILE_CONFIRM_UNPUBLISH', { name: row.name }, '取消公开「{name}」？已分发出去的公开地址将无法访问。'),
        t('G2_LBL_TIP', '提示'),
        { type: 'warning' },
      );
      await FileObjectApi.unpublish(row.id);
      row.publicFlag = PUBLIC_NO;
    } else {
      await FileObjectApi.publish(row.id);
      row.publicFlag = PUBLIC_YES;
    }
    return true;
  } catch {
    return false;
  }
};

const copyPublicUrl = async (row: FileObject) => {
  const url = await FileObjectApi.publish(row.id);
  try {
    await navigator.clipboard.writeText(url);
    ElMessage.success(t('G2_MSG_COPIED', '已复制'));
  } catch {
    ElMessageBox.alert(url, t('MG_FILE_BTN_COPY_URL', '复制公开地址'));
  }
};

// ---------------------------------------------------------------- 改名、删除

const renameVisible = ref(false);
const renameFormRef = ref<FormInstance | null>(null);
const renameForm = reactive({ id: 0, name: '' });
const renameRules: FormRules = {
  name: [{ required: true, message: t('MG_FILE_PH_NAME', '请输入文件名'), trigger: 'blur' }],
};

const openRename = (row: FileObject) => {
  renameForm.id = row.id;
  renameForm.name = row.name;
  renameFormRef.value?.clearValidate();
  renameVisible.value = true;
};

const submitRename = async () => {
  const valid = await renameFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  await FileObjectApi.rename(renameForm.id, renameForm.name.trim());
  ElMessage.success(t('G2_MSG_UPDATE_OK', '更新成功'));
  renameVisible.value = false;
  await loadData();
};

const handleDelete = (row: FileObject) => {
  ElMessageBox.confirm(
    t('MG_FILE_CONFIRM_DELETE', { name: row.name }, '确认删除文件「{name}」吗？删除后文件内容一并清除，已分发的地址将无法访问。'),
    t('G2_LBL_TIP', '提示'),
    { type: 'warning' },
  )
    .then(async () => {
      await FileObjectApi.remove(row.id);
      if (tableData.value.length === 1 && pagination.pageNum > 1) {
        pagination.pageNum--;
      }
      await loadData();
      ElMessage.success(t('G2_MSG_DELETE_OK', '删除成功'));
    })
    .catch(() => {});
};

onMounted(() => {
  refreshQueryStorageOptions();
  loadData();
});
</script>

<style scoped>
.file_object-page {
  padding: 20px;
  background-color: var(--g2-bg-page);
  min-height: 100%;
  height: 100%;
  box-sizing: border-box;
}

.file_object-page__search {
  margin-bottom: 12px;
  background-color: var(--g2-bg-container);
}

.file_object-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 16px 20px;
  background-color: var(--g2-bg-container);
  border-radius: 4px;
}

.file_object-page__header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}

.file_object-page__header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.file_object-page__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.file_object-page__upload {
  width: 100%;
}

.file_object-page__progress {
  width: 100%;
  margin-top: 8px;
}

.file_object-page__hint {
  margin-left: 8px;
  color: var(--g2-text-secondary);
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
