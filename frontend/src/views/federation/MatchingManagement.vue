<template>
  <div class="page-container">
    <h2 class="page-title">匹配管理</h2>

    <!-- 企业列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>企业列表</span>
          <el-button type="primary" size="small" @click="fetchCompanies">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <el-table :data="companyList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="company_name" label="公司名称" width="200" />
        <el-table-column prop="real_name" label="联系人" width="120" />
        <el-table-column label="已匹配专家" min-width="300">
          <template #default="{ row }">
            <div v-if="row.matchedExperts && row.matchedExperts.length > 0" class="expert-tags">
              <el-tag
                v-for="expert in row.matchedExperts"
                :key="expert.id"
                closable
                @close="handleRemoveMatch(row, expert)"
                style="margin-right: 5px; margin-bottom: 5px;"
              >
                {{ expert.real_name }} ({{ expert.specialties }})
              </el-tag>
            </div>
            <el-text v-else type="info">未匹配专家</el-text>
          </template>
        </el-table-column>
        <el-table-column label="匹配数量" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getMatchCountType(row.matchedExperts?.length || 0)">
              {{ row.matchedExperts?.length || 0 }} / 5
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="showMatchDialog(row)">
              配置专家
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 匹配专家对话框 -->
    <el-dialog
      :title="`为【${currentCompany?.company_name}】配置专家`"
      v-model="dialogVisible"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-alert
        title="提示：每个企业需要匹配 3-5 位专家"
        type="info"
        :closable="false"
        style="margin-bottom: 20px;"
      />

      <!-- 搜索专家 -->
      <el-form :inline="true" style="margin-bottom: 15px;">
        <el-form-item label="等级">
          <el-select v-model="expertSearch.level" placeholder="全部" clearable style="width: 120px">
            <el-option label="初级" value="junior" />
            <el-option label="中级" value="intermediate" />
            <el-option label="高级" value="senior" />
          </el-select>
        </el-form-item>
        <el-form-item label="特长">
          <el-input v-model="expertSearch.specialties" placeholder="输入特长关键词" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchExperts">查询</el-button>
        </el-form-item>
      </el-form>

      <!-- 已选择的专家 -->
      <div v-if="selectedExperts.length > 0" style="margin-bottom: 15px;">
        <el-text type="primary">已选择 {{ selectedExperts.length }} 位专家：</el-text>
        <div style="margin-top: 10px;">
          <el-tag
            v-for="expert in selectedExperts"
            :key="expert.id"
            closable
            @close="removeExpert(expert)"
            style="margin-right: 5px; margin-bottom: 5px;"
            type="success"
          >
            {{ expert.real_name }} - {{ expert.specialties }}
          </el-tag>
        </div>
      </div>

      <!-- 专家列表 -->
      <el-table
        :data="expertList"
        v-loading="expertLoading"
        max-height="400"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" :selectable="checkSelectable" />
        <el-table-column prop="real_name" label="姓名" width="100" />
        <el-table-column prop="level" label="等级" width="80">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)" size="small">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="specialties" label="专家特长" min-width="200" />
        <el-table-column prop="email" label="邮箱" width="150" />
      </el-table>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitMatch" :loading="submitting">
          确定匹配
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCompanyList, getExpertList } from '@/api/user'
import { getExpertsByCompany, batchCreateMatching, deleteMatching } from '@/api/matching'

const loading = ref(false)
const expertLoading = ref(false)
const companyList = ref([])
const expertList = ref([])
const dialogVisible = ref(false)
const submitting = ref(false)
const currentCompany = ref(null)
const selectedExperts = ref([])

const expertSearch = reactive({
  level: '',
  specialties: ''
})

const getLevelText = (level) => {
  const levels = { junior: '初级', intermediate: '中级', senior: '高级' }
  return levels[level] || '未知'
}

const getLevelType = (level) => {
  const types = { junior: 'info', intermediate: 'warning', senior: 'danger' }
  return types[level] || 'info'
}

const getMatchCountType = (count) => {
  if (count === 0) return 'info'
  if (count < 3) return 'warning'
  if (count >= 3 && count <= 5) return 'success'
  return 'danger'
}

// 获取企业列表及其已匹配的专家
const fetchCompanies = async () => {
  loading.value = true
  try {
    const res = await getCompanyList()
    const companies = res.companies || []

    // 为每个企业获取已匹配的专家
    for (const company of companies) {
      try {
        const matchRes = await getExpertsByCompany(company.id)
        company.matchedExperts = matchRes.matchings?.map(m => ({
          matchingId: m.id,
          id: m.Expert?.id,
          real_name: m.Expert?.real_name,
          specialties: m.Expert?.specialties
        })) || []
      } catch (error) {
        company.matchedExperts = []
      }
    }

    companyList.value = companies
  } catch (error) {
    ElMessage.error('获取企业列表失败')
  } finally {
    loading.value = false
  }
}

// 获取专家列表
const fetchExperts = async () => {
  expertLoading.value = true
  try {
    const params = {
      level: expertSearch.level || undefined,
      specialties: expertSearch.specialties || undefined
    }
    const res = await getExpertList(params)
    expertList.value = res.experts || []
  } catch (error) {
    ElMessage.error('获取专家列表失败')
  } finally {
    expertLoading.value = false
  }
}

const searchExperts = () => {
  fetchExperts()
}

// 显示匹配对话框
const showMatchDialog = async (company) => {
  currentCompany.value = company
  selectedExperts.value = [...(company.matchedExperts || [])]
  expertSearch.level = ''
  expertSearch.specialties = ''
  await fetchExperts()
  dialogVisible.value = true
}

// 检查是否可选择（最多5个）
const checkSelectable = (row) => {
  const isAlreadySelected = selectedExperts.value.some(e => e.id === row.id)
  return isAlreadySelected || selectedExperts.value.length < 5
}

// 处理选择变化
const handleSelectionChange = (selection) => {
  // 合并已选择的和新选择的
  const existingIds = selectedExperts.value.map(e => e.id)
  const newSelections = selection.filter(s => !existingIds.includes(s.id))

  if (selectedExperts.value.length + newSelections.length > 5) {
    ElMessage.warning('最多只能选择5位专家')
    return
  }

  selectedExperts.value = [
    ...selectedExperts.value,
    ...newSelections.map(s => ({
      id: s.id,
      real_name: s.real_name,
      specialties: s.specialties
    }))
  ]
}

// 移除已选择的专家
const removeExpert = (expert) => {
  selectedExperts.value = selectedExperts.value.filter(e => e.id !== expert.id)
}

// 提交匹配
const handleSubmitMatch = async () => {
  if (selectedExperts.value.length < 3) {
    ElMessage.warning('至少需要选择3位专家')
    return
  }

  if (selectedExperts.value.length > 5) {
    ElMessage.warning('最多只能选择5位专家')
    return
  }

  submitting.value = true
  try {
    const expertIds = selectedExperts.value.map(e => e.id)
    await batchCreateMatching({
      company_id: currentCompany.value.id,
      expert_ids: expertIds
    })

    ElMessage.success('专家匹配成功')
    dialogVisible.value = false
    fetchCompanies()
  } catch (error) {
    ElMessage.error('匹配失败')
  } finally {
    submitting.value = false
  }
}

// 删除匹配关系
const handleRemoveMatch = (company, expert) => {
  ElMessageBox.confirm(
    `确定要移除专家【${expert.real_name}】与企业【${company.company_name}】的匹配关系吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteMatching(expert.matchingId)
      ElMessage.success('移除成功')
      fetchCompanies()
    } catch (error) {
      ElMessage.error('移除失败')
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

.page-title {
  font-size: 20px;
  color: #333;
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.expert-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>
