<template>
  <div class="page-container">
    <h2 class="page-title">匹配企业</h2>

    <el-card v-loading="loading">
      <div v-if="companyList.length === 0" class="empty-state">
        <el-empty description="暂无匹配的企业">
          <el-text type="info">请等待工商联为您分配企业</el-text>
        </el-empty>
      </div>

      <div v-else class="company-grid">
        <el-card
          v-for="company in companyList"
          :key="company.id"
          class="company-card"
          shadow="hover"
        >
          <template #header>
            <div class="card-header">
              <span class="company-name">{{ company.Company?.company_name }}</span>
              <el-tag :type="getLevelType(company.Company?.level)">
                {{ getLevelText(company.Company?.level) }}
              </el-tag>
            </div>
          </template>

          <div class="company-info">
            <div class="info-item">
              <el-icon><User /></el-icon>
              <span class="label">联系人：</span>
              <span class="value">{{ company.Company?.real_name }}</span>
            </div>

            <div class="info-item">
              <el-icon><Message /></el-icon>
              <span class="label">邮箱：</span>
              <span class="value">{{ company.Company?.email || '暂无' }}</span>
            </div>

            <div class="info-item">
              <el-icon><Phone /></el-icon>
              <span class="label">电话：</span>
              <span class="value">{{ company.Company?.phone || '暂无' }}</span>
            </div>

            <div class="info-item">
              <el-icon><Calendar /></el-icon>
              <span class="label">匹配时间：</span>
              <span class="value">{{ formatDate(company.created_at) }}</span>
            </div>

            <div class="info-item">
              <el-icon><TrendCharts /></el-icon>
              <span class="label">匹配度：</span>
              <el-rate
                v-model="company.match_score_display"
                disabled
                show-score
                :max="5"
                score-template="{value}分"
              />
            </div>

            <div class="info-item status-item">
              <el-icon><CircleCheck /></el-icon>
              <span class="label">匹配状态：</span>
              <el-tag :type="getStatusType(company.status)" size="small">
                {{ getStatusText(company.status) }}
              </el-tag>
            </div>
          </div>

          <div class="card-footer">
            <el-button
              type="primary"
              size="small"
              @click="handleCounsel(company)"
            >
              <el-icon><Promotion /></el-icon>
              企业辅导
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="handleViewQuestionnaire(company)"
            >
              <el-icon><Document /></el-icon>
              查看问卷
            </el-button>
          </div>
        </el-card>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { getCompaniesByExpert } from '@/api/matching'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const companyList = ref([])

const getLevelText = (level) => {
  const levels = { junior: '初级', intermediate: '中级', senior: '高级' }
  return levels[level] || '未知'
}

const getLevelType = (level) => {
  const types = { junior: 'info', intermediate: 'warning', senior: 'danger' }
  return types[level] || 'info'
}

const getStatusText = (status) => {
  const statuses = {
    matched: '已匹配',
    active: '进行中',
    replaced: '已更换'
  }
  return statuses[status] || '未知'
}

const getStatusType = (status) => {
  const types = {
    matched: 'warning',
    active: 'success',
    replaced: 'info'
  }
  return types[status] || 'info'
}

const formatDate = (dateString) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const fetchCompanies = async () => {
  loading.value = true
  try {
    const res = await getCompaniesByExpert(userStore.userId)
    companyList.value = (res.matchings || []).map(m => ({
      ...m,
      match_score_display: Math.floor((m.match_score || 0) / 20) // 转换为5分制
    }))
  } catch (error) {
    ElMessage.error('获取企业列表失败')
  } finally {
    loading.value = false
  }
}

const handleCounsel = (company) => {
  router.push({
    name: 'CounselCompany',
    params: { id: company.Company?.id }
  })
}

const handleViewQuestionnaire = (company) => {
  ElMessage.info('查看问卷功能开发中...')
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

.empty-state {
  padding: 40px 0;
  text-align: center;
}

.company-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.company-card {
  transition: transform 0.3s;
}

.company-card:hover {
  transform: translateY(-5px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.company-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.company-info {
  padding: 10px 0;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
}

.info-item .el-icon {
  margin-right: 8px;
  color: #909399;
}

.info-item .label {
  color: #606266;
  margin-right: 8px;
  min-width: 80px;
}

.info-item .value {
  color: #303133;
  flex: 1;
}

.status-item {
  padding-top: 8px;
  border-top: 1px dashed #ebeef5;
}

.card-footer {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.card-footer .el-button {
  flex: 1;
}
</style>
