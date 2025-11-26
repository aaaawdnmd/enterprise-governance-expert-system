<template>
  <div class="dashboard">
    <h1 class="page-title">工商联管理首页</h1>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #409eff;">
              <el-icon :size="32"><Document /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.questionnaires }}</div>
              <div class="stats-label">问卷总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #67c23a;">
              <el-icon :size="32"><User /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.experts }}</div>
              <div class="stats-label">专家总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #e6a23c;">
              <el-icon :size="32"><OfficeBuilding /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.companies }}</div>
              <div class="stats-label">企业总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stats-card">
          <div class="stats-content">
            <div class="stats-icon" style="background-color: #f56c6c;">
              <el-icon :size="32"><DataAnalysis /></el-icon>
            </div>
            <div class="stats-info">
              <div class="stats-value">{{ stats.reports }}</div>
              <div class="stats-label">报告总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>最近问卷</span>
          </template>
          <el-table :data="recentQuestionnaires" style="width: 100%">
            <el-table-column prop="title" label="问卷标题" />
            <el-table-column prop="year" label="年份" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <template #header>
            <span>快捷操作</span>
          </template>
          <div class="quick-actions">
            <el-button type="primary" @click="goTo('/federation/questionnaires')">
              <el-icon><Document /></el-icon>
              创建问卷
            </el-button>
            <el-button type="success" @click="goTo('/federation/experts')">
              <el-icon><User /></el-icon>
              管理专家
            </el-button>
            <el-button type="warning" @click="goTo('/federation/matching')">
              <el-icon><Link /></el-icon>
              匹配管理
            </el-button>
            <el-button type="danger" @click="goTo('/federation/reports')">
              <el-icon><DataAnalysis /></el-icon>
              生成报告
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const stats = ref({
  questionnaires: 0,
  experts: 0,
  companies: 0,
  reports: 0
})

const recentQuestionnaires = ref([])

const getStatusType = (status) => {
  const types = {
    draft: 'info',
    published: 'success',
    closed: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    draft: '草稿',
    published: '已发布',
    closed: '已关闭'
  }
  return texts[status] || '未知'
}

const goTo = (path) => {
  router.push(path)
}

onMounted(() => {
  // 这里可以调用API获取统计数据
  stats.value = {
    questionnaires: 15,
    experts: 28,
    companies: 42,
    reports: 36
  }

  recentQuestionnaires.value = [
    { title: '2025年企业治理评价问卷', year: 2025, status: 'published' },
    { title: '2024年度总结问卷', year: 2024, status: 'closed' },
    { title: '企业发展规划问卷', year: 2025, status: 'draft' }
  ]
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.page-title {
  font-size: 24px;
  color: #333;
  margin-bottom: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stats-card {
  cursor: pointer;
  transition: transform 0.3s;
}

.stats-card:hover {
  transform: translateY(-5px);
}

.stats-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stats-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stats-info {
  flex: 1;
}

.stats-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
}

.stats-label {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.quick-actions .el-button {
  height: 60px;
  font-size: 16px;
}
</style>
