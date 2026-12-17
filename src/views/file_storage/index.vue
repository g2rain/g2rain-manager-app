<template>
  <div class="file_storage-page">
    <el-card class="file_storage-page__search" shadow="never">
      <QueryForm ref="queryFormRef" v-model="baseQueryForm" @search="handleSearch">
        <el-form-item :label="$t('G2_FIELD_ORGAN', '所属机构')">
          <OrganSelect v-model="queryForm.organId" :placeholder="$t('G2_PH_ORGAN', '请选择所属机构')" width="200px" />
        </el-form-item>
        <el-form-item :label="$t('MG_STORAGE_FIELD_NAME', '存储名称')">
          <el-input v-model="queryForm.name" :placeholder="$t('MG_STORAGE_PH_NAME', '请输入存储名称')" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item :label="$t('MG_STORAGE_FIELD_TYPE', '存储类型')">
          <el-select v-model="queryForm.type" :placeholder="$t('MG_STORAGE_PH_TYPE', '请选择存储类型')" clearable style="width: 160px">
            <el-option v-for="option in typeOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('G2_FIELD_STATUS', '状态')">
          <el-select v-model="queryForm.status" :placeholder="$t('MG_STORAGE_PH_STATUS', '请选择状态')" clearable style="width: 140px">
            <el-option :label="$t('G2_OPT_ACTIVE', '有效')" :value="StorageStatus.ACTIVE" />
            <el-option :label="$t('G2_OPT_INACTIVE', '无效')" :value="StorageStatus.INACTIVE" />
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

    <div class="file_storage-page__header">
      <div class="file_storage-page__title-group">
        <h2>{{ $t('MG_STORAGE_TITLE', '存储配置') }}</h2>
      </div>
      <el-button type="primary" v-permission="'file_storage:add'" @click="handleCreate">
        {{ $t('MG_STORAGE_BTN_ADD', '新增存储') }}
      </el-button>
    </div>

    <SortableTable :data="tableData" border stripe style="width: 100%" :enable-multi-sort="true" @sort-change="handleSortChange">
      <el-table-column prop="id" :label="$t('G2_FIELD_ID', 'ID')" width="120" />
      <el-table-column :label="$t('G2_FIELD_ORGAN', '所属机构')" width="160">
        <template #default="{ row }">{{ row.organName || row.organId }}</template>
      </el-table-column>
      <el-table-column prop="name" :label="$t('MG_STORAGE_FIELD_NAME', '存储名称')" min-width="160" show-overflow-tooltip />
      <el-table-column :label="$t('MG_STORAGE_FIELD_TYPE', '存储类型')" width="140">
        <template #default="{ row }">{{ typeLabel(row.type) }}</template>
      </el-table-column>
      <el-table-column :label="$t('MG_STORAGE_FIELD_DIR', '目录名')" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ parseDir(row.config) }}</template>
      </el-table-column>
      <el-table-column prop="status" :label="$t('G2_FIELD_STATUS', '状态')" width="120">
        <template #default="{ row }">
          <StatusSwitch
            v-model="row.status"
            permission="file_storage:edit"
            active-value="ACTIVE"
            inactive-value="INACTIVE"
            usage-code="ENABLE_STATUS"
            :api-method="changeStatus(row)"
            @success="loadData"
          />
        </template>
      </el-table-column>
      <el-table-column prop="description" :label="$t('MG_STORAGE_FIELD_DESC', '说明')" min-width="160" show-overflow-tooltip />
      <TableColumn prop="createTime" :label="$t('G2_FIELD_CREATE_TIME', '创建时间')" width="180" sortable="custom" />
      <TableColumn prop="updateTime" :label="$t('G2_FIELD_UPDATE_TIME', '更新时间')" width="180" sortable="custom" />
      <el-table-column :label="$t('G2_FIELD_ACTION', '操作')" fixed="right" width="220">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="handleView(row)">{{ $t('G2_BTN_DETAIL', '明细') }}</el-button>
          <el-button type="primary" v-permission="'file_storage:edit'" link size="small" @click="handleEdit(row)">{{ $t('G2_BTN_EDIT', '编辑') }}</el-button>
          <el-button type="danger" v-permission="'file_storage:delete'" link size="small" @click="handleDelete(row)">{{ $t('G2_BTN_DELETE', '删除') }}</el-button>
        </template>
        <template #header>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span>{{ $t('G2_FIELD_ACTION', '操作') }}</span>
            <SortManagerButton />
          </div>
        </template>
      </el-table-column>
    </SortableTable>

    <div class="file_storage-page__pagination">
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

    <el-dialog v-model="editDialogVisible" :title="isEdit ? $t('MG_STORAGE_DLG_EDIT', '编辑存储') : $t('MG_STORAGE_DLG_ADD', '新增存储')" width="520px">
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="100px">
        <el-form-item :label="$t('G2_FIELD_ORGAN', '所属机构')" prop="organId">
          <OrganSelect
            v-model="editForm.organId"
            :disabled="isEdit"
            :placeholder="$t('G2_PH_ORGAN', '请选择所属机构')"
            width="100%"
          />
        </el-form-item>
        <el-form-item :label="$t('MG_STORAGE_FIELD_NAME', '存储名称')" prop="name">
          <el-input v-model="editForm.name" :placeholder="$t('MG_STORAGE_PH_NAME', '请输入存储名称')" maxlength="64" />
        </el-form-item>
        <el-form-item :label="$t('MG_STORAGE_FIELD_TYPE', '存储类型')" prop="type">
          <el-select v-model="editForm.type" :placeholder="$t('MG_STORAGE_PH_TYPE', '请选择存储类型')" style="width: 100%">
            <el-option v-for="option in typeOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('MG_STORAGE_FIELD_DIR', '目录名')" prop="dir">
          <el-input v-model="editForm.dir" :placeholder="$t('MG_STORAGE_PH_DIR', '请输入目录名')" maxlength="64" />
        </el-form-item>
        <el-form-item :label="$t('MG_STORAGE_FIELD_DESC', '说明')" prop="description">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="2"
            :placeholder="$t('MG_STORAGE_PH_DESC', '请输入说明')"
            maxlength="512"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">{{ $t('G2_BTN_CANCEL', '取消') }}</el-button>
          <el-button type="primary" @click="submitEdit">{{ $t('G2_BTN_SAVE', '保存') }}</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" :title="$t('MG_STORAGE_DETAIL', '存储明细')" width="520px">
      <el-descriptions :column="1" border>
        <el-descriptions-item :label="$t('G2_FIELD_ID', 'ID')">{{ currentRow?.id }}</el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_ORGAN', '所属机构')">{{ currentRow?.organName || currentRow?.organId }}</el-descriptions-item>
        <el-descriptions-item :label="$t('MG_STORAGE_FIELD_NAME', '存储名称')">{{ currentRow?.name }}</el-descriptions-item>
        <el-descriptions-item :label="$t('MG_STORAGE_FIELD_TYPE', '存储类型')">{{ typeLabel(currentRow?.type) }}</el-descriptions-item>
        <el-descriptions-item :label="$t('MG_STORAGE_FIELD_DIR', '目录名')">{{ parseDir(currentRow?.config) }}</el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_STATUS', '状态')">{{ statusLabel(currentRow?.status) }}</el-descriptions-item>
        <el-descriptions-item :label="$t('MG_STORAGE_FIELD_DESC', '说明')">{{ currentRow?.description }}</el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_CREATE_TIME', '创建时间')">{{ currentRow?.createTime }}</el-descriptions-item>
        <el-descriptions-item :label="$t('G2_FIELD_UPDATE_TIME', '更新时间')">{{ currentRow?.updateTime }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="detailDialogVisible = false">{{ $t('G2_BTN_CLOSE', '关闭') }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessageBox, ElMessage } from 'element-plus';
import { t } from '@platform/i18n';
import { FileStorageApi } from './api';
import { StorageStatus, StorageType, type FileStorage, type FileStoragePayload, type FileStorageQuery } from './type';
import type { BaseSelectListDto, PageSelectListDto } from '@platform/types/api.type';
import { SortableTable, TableColumn, SortManagerButton, QueryForm } from '@g2rain/ui';
import { OrganSelect, StatusSwitch } from '@g2rain/ui/platform';

const DIR_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

const typeOptions = [
  { value: StorageType.LOCAL, label: t('MG_STORAGE_TYPE_LOCAL', '本地磁盘') },
];

function typeLabel(type?: string): string {
  if (!type) return '';
  return typeOptions.find((option) => option.value === type)?.label ?? type;
}

function statusLabel(status?: string): string {
  if (status === StorageStatus.ACTIVE) return t('G2_OPT_ACTIVE', '有效');
  if (status === StorageStatus.INACTIVE) return t('G2_OPT_INACTIVE', '无效');
  return status || '';
}

function parseDir(config?: string): string {
  if (!config) return '';
  try {
    const parsed = JSON.parse(config) as { dir?: unknown };
    return typeof parsed.dir === 'string' ? parsed.dir : '';
  } catch {
    return '';
  }
}

const changeStatus = (row: FileStorage) =>
  ({ nextValue }: { nextValue: string | number | boolean }) =>
    FileStorageApi.updateStatus(row.id, String(nextValue));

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
  type: '',
  status: '',
});

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

const tableData = ref<FileStorage[]>([]);

const loadData = async () => {
  try {
    const query = Object.fromEntries(
      Object.entries({ ...baseQueryForm.value, ...queryForm })
        .filter(([_, v]) => (v ?? '') !== '' && [v].flat().length)
    ) as FileStorageQuery;

    const pageData = await FileStorageApi.page({
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      ...query,
    } as PageSelectListDto & FileStorageQuery);

    tableData.value = pageData.records;
    pagination.total = pageData.total;
  } catch {
    // 请求失败已由 http 层统一提示
  }
};

const handleSortChange = (params: Record<string, string>) => {
  queryFormRef.value?.updateSorts(params);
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
  queryForm.type = '';
  queryForm.status = '';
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

const currentRow = ref<FileStorage | null>(null);
const detailDialogVisible = ref(false);

const handleView = (row: FileStorage) => {
  currentRow.value = { ...row };
  detailDialogVisible.value = true;
};

const handleDelete = (row: FileStorage) => {
  ElMessageBox.confirm(
    t('MG_STORAGE_DEL_CONFIRM', { name: row.name }, '确认删除存储「{name}」吗？'),
    t('G2_LBL_TIP', '提示'),
    { type: 'warning' },
  )
    .then(async () => {
      await FileStorageApi.remove(row.id);
      if (tableData.value.length === 1 && pagination.pageNum > 1) {
        pagination.pageNum--;
      }
      await loadData();
      ElMessage.success(t('G2_MSG_DELETE_OK', '删除成功'));
    })
    .catch(() => {});
};

const editDialogVisible = ref(false);
const isEdit = ref(false);
const editFormRef = ref<FormInstance | null>(null);

const editForm = reactive({
  id: undefined as number | undefined,
  organId: undefined as number | undefined,
  name: '',
  type: StorageType.LOCAL as string,
  dir: '',
  description: '',
});

const editRules: FormRules = {
  organId: [{ required: true, message: t('MG_STORAGE_VLD_ORGAN', '请选择所属机构'), trigger: 'change' }],
  name: [{ required: true, message: t('MG_STORAGE_VLD_NAME', '请输入存储名称'), trigger: 'blur' }],
  type: [{ required: true, message: t('MG_STORAGE_VLD_TYPE', '请选择存储类型'), trigger: 'change' }],
  dir: [
    { required: true, message: t('MG_STORAGE_VLD_DIR', '请输入目录名'), trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (!value || DIR_PATTERN.test(String(value))) {
          callback();
          return;
        }
        callback(new Error(t('MG_STORAGE_VLD_DIR_FORMAT', '目录名仅允许字母、数字、-、_，长度 1–64')));
      },
      trigger: 'blur',
    },
  ],
};

const handleCreate = () => {
  isEdit.value = false;
  editFormRef.value?.clearValidate();
  editForm.id = undefined;
  editForm.organId = undefined;
  editForm.name = '';
  editForm.type = StorageType.LOCAL;
  editForm.dir = '';
  editForm.description = '';
  editDialogVisible.value = true;
};

const handleEdit = (row: FileStorage) => {
  isEdit.value = true;
  editFormRef.value?.clearValidate();
  editForm.id = row.id;
  editForm.organId = row.organId;
  editForm.name = row.name;
  editForm.type = row.type || StorageType.LOCAL;
  editForm.dir = parseDir(row.config);
  editForm.description = row.description || '';
  editDialogVisible.value = true;
};

const submitEdit = async () => {
  if (!editFormRef.value) return;
  const valid = await editFormRef.value.validate();
  if (!valid) return;

  const payload: FileStoragePayload = {
    organId: editForm.organId,
    name: editForm.name,
    type: editForm.type,
    config: JSON.stringify({ dir: editForm.dir }),
    description: editForm.description,
  };

  if (isEdit.value) {
    payload.id = editForm.id;
  } else {
    payload.status = StorageStatus.ACTIVE;
  }

  await FileStorageApi.save(payload);
  ElMessage.success(isEdit.value ? t('G2_MSG_UPDATE_OK', '更新成功') : t('G2_MSG_ADD_OK', '新增成功'));
  await loadData();
  editDialogVisible.value = false;
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.file_storage-page {
  padding: 20px;
  background-color: var(--g2-bg-page);
  min-height: 100%;
  height: 100%;
  box-sizing: border-box;
}

.file_storage-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  margin-top: 0;
  padding: 16px 20px;
  background-color: var(--g2-bg-container);
  border-radius: 4px;
}

.file_storage-page__title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file_storage-page__header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.file_storage-page__search {
  margin-bottom: 12px;
  background-color: var(--g2-bg-container);
}

.file_storage-page__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
