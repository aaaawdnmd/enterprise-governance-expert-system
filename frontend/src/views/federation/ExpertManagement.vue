<template>
  <div class="page-container">
    <div class="page-header">
      <h2>专家管理</h2>
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        添加专家
      </el-button>
    </div>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true">
        <el-form-item label="等级">
          <el-select v-model="searchForm.level" placeholder="请选择" clearable style="width: 120px">
            <el-option label="初级" value="junior" />
            <el-option label="中级" value="intermediate" />
            <el-option label="高级" value="senior" />
          </el-select>
        </el-form-item>
        <el-form-item label="特长">
          <el-input v-model="searchForm.specialties" placeholder="请输入特长" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchExperts">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 专家列表 -->
    <el-card class="table-card">
      <el-table :data="expertList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="150" />
        <el-table-column prop="real_name" label="姓名" width="120" />
        <el-table-column prop="level" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="specialties" label="专家特长" min-width="200" />
        <el-table-column prop="email" label="邮箱" width="180" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'">
              {{ row.status === 'active' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="showEditDialog(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="expertForm" :rules="rules" ref="expertFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="expertForm.username" :disabled="isEdit" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!isEdit">
          <el-input v-model="expertForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="姓名" prop="real_name">
          <el-input v-model="expertForm.real_name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="等级" prop="level">
          <el-select v-model="expertForm.level" placeholder="请选择等级" style="width: 100%">
            <el-option label="初级" value="junior" />
            <el-option label="中级" value="intermediate" />
            <el-option label="高级" value="senior" />
          </el-select>
        </el-form-item>
        <el-form-item label="专家特长" prop="specialties">
          <el-input
            v-model="expertForm.specialties"
            type="textarea"
            :rows="3"
            placeholder="请输入专家特长，多个特长用逗号分隔"
          />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="expertForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="expertForm.phone" placeholder="请输入电话" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getExpertList, register, updateUser, deleteUser } from '@/api/user'

const loading = ref(false)
const expertList = ref([])
const dialogVisible = ref(false)
const submitting = ref(false)
const isEdit = ref(false)
const expertFormRef = ref(null)

const searchForm = reactive({
  level: '',
  specialties: ''
})

const expertForm = reactive({
  id: null,
  username: '',
  password: '',
  real_name: '',
  level: 'junior',
  specialties: '',
  email: '',
  phone: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  real_name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  level: [{ required: true, message: '请选择等级', trigger: 'change' }]
}

const dialogTitle = ref('添加专家')

const getLevelText = (level) => {
  const levels = {
    junior: '初级',
    intermediate: '中级',
    senior: '高级'
  }
  return levels[level] || '未知'
}

const getLevelType = (level) => {
  const types = {
    junior: 'info',
    intermediate: 'warning',
    senior: 'danger'
  }
  return types[level] || 'info'
}

const fetchExperts = async () => {
  loading.value = true
  try {
    const params = {
      user_type: 'expert',
      level: searchForm.level || undefined,
      specialties: searchForm.specialties || undefined
    }
    const res = await getExpertList(params)
    expertList.value = res.experts || []
  } catch (error) {
    ElMessage.error('获取专家列表失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.level = ''
  searchForm.specialties = ''
  fetchExperts()
}

const showAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '添加专家'
  resetForm()
  dialogVisible.value = true
}

const showEditDialog = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑专家'
  Object.assign(expertForm, {
    id: row.id,
    username: row.username,
    real_name: row.real_name,
    level: row.level,
    specialties: row.specialties || '',
    email: row.email || '',
    phone: row.phone || ''
  })
  dialogVisible.value = true
}

const resetForm = () => {
  Object.assign(expertForm, {
    id: null,
    username: '',
    password: '',
    real_name: '',
    level: 'junior',
    specialties: '',
    email: '',
    phone: ''
  })
  if (expertFormRef.value) {
    expertFormRef.value.clearValidate()
  }
}

const handleSubmit = async () => {
  if (!expertFormRef.value) return

  await expertFormRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value) {
        // 编辑
        await updateUser(expertForm.id, {
          real_name: expertForm.real_name,
          level: expertForm.level,
          specialties: expertForm.specialties,
          email: expertForm.email,
          phone: expertForm.phone
        })
        ElMessage.success('专家信息更新成功')
      } else {
        // 添加
        await register({
          username: expertForm.username,
          password: expertForm.password,
          user_type: 'expert',
          level: expertForm.level,
          real_name: expertForm.real_name,
          specialties: expertForm.specialties,
          email: expertForm.email,
          phone: expertForm.phone
        })
        ElMessage.success('专家添加成功')
      }
      dialogVisible.value = false
      fetchExperts()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该专家吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteUser(row.id)
      ElMessage.success('删除成功')
      fetchExperts()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

onMounted(() => {
  fetchExperts()
})
</script>

<style scoped>
.page-container {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  color: #333;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>
