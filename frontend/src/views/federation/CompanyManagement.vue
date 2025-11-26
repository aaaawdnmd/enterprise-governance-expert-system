<template>
  <div class="page-container">
    <div class="page-header">
      <h2>企业管理</h2>
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        添加企业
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
        <el-form-item>
          <el-button type="primary" @click="fetchCompanies">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 企业列表 -->
    <el-card class="table-card">
      <el-table :data="companyList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="150" />
        <el-table-column prop="company_name" label="公司名称" width="200" />
        <el-table-column prop="real_name" label="联系人" width="120" />
        <el-table-column prop="level" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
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
      <el-form :model="companyForm" :rules="rules" ref="companyFormRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="companyForm.username" :disabled="isEdit" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!isEdit">
          <el-input v-model="companyForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="公司名称" prop="company_name">
          <el-input v-model="companyForm.company_name" placeholder="请输入公司名称" />
        </el-form-item>
        <el-form-item label="联系人" prop="real_name">
          <el-input v-model="companyForm.real_name" placeholder="请输入联系人姓名" />
        </el-form-item>
        <el-form-item label="等级" prop="level">
          <el-select v-model="companyForm.level" placeholder="请选择等级" style="width: 100%">
            <el-option label="初级" value="junior" />
            <el-option label="中级" value="intermediate" />
            <el-option label="高级" value="senior" />
          </el-select>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="companyForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="companyForm.phone" placeholder="请输入电话" />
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
import { getCompanyList, register, updateUser, deleteUser } from '@/api/user'

const loading = ref(false)
const companyList = ref([])
const dialogVisible = ref(false)
const submitting = ref(false)
const isEdit = ref(false)
const companyFormRef = ref(null)

const searchForm = reactive({
  level: ''
})

const companyForm = reactive({
  id: null,
  username: '',
  password: '',
  company_name: '',
  real_name: '',
  level: 'junior',
  email: '',
  phone: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  company_name: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
  real_name: [{ required: true, message: '请输入联系人姓名', trigger: 'blur' }],
  level: [{ required: true, message: '请选择等级', trigger: 'change' }]
}

const dialogTitle = ref('添加企业')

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

const fetchCompanies = async () => {
  loading.value = true
  try {
    const params = {
      level: searchForm.level || undefined
    }
    const res = await getCompanyList(params)
    companyList.value = res.companies || []
  } catch (error) {
    ElMessage.error('获取企业列表失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.level = ''
  fetchCompanies()
}

const showAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '添加企业'
  resetForm()
  dialogVisible.value = true
}

const showEditDialog = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑企业'
  Object.assign(companyForm, {
    id: row.id,
    username: row.username,
    company_name: row.company_name || '',
    real_name: row.real_name,
    level: row.level,
    email: row.email || '',
    phone: row.phone || ''
  })
  dialogVisible.value = true
}

const resetForm = () => {
  Object.assign(companyForm, {
    id: null,
    username: '',
    password: '',
    company_name: '',
    real_name: '',
    level: 'junior',
    email: '',
    phone: ''
  })
  if (companyFormRef.value) {
    companyFormRef.value.clearValidate()
  }
}

const handleSubmit = async () => {
  if (!companyFormRef.value) return

  await companyFormRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value) {
        // 编辑
        await updateUser(companyForm.id, {
          company_name: companyForm.company_name,
          real_name: companyForm.real_name,
          level: companyForm.level,
          email: companyForm.email,
          phone: companyForm.phone
        })
        ElMessage.success('企业信息更新成功')
      } else {
        // 添加
        await register({
          username: companyForm.username,
          password: companyForm.password,
          user_type: 'company',
          level: companyForm.level,
          company_name: companyForm.company_name,
          real_name: companyForm.real_name,
          email: companyForm.email,
          phone: companyForm.phone
        })
        ElMessage.success('企业添加成功')
      }
      dialogVisible.value = false
      fetchCompanies()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该企业吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteUser(row.id)
      ElMessage.success('删除成功')
      fetchCompanies()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

onMounted(() => {
  fetchCompanies()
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
