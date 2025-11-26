<template>
  <div class="page-container">
    <h2 class="page-title">我的专家</h2>

    <el-card v-loading="loading">
      <div v-if="expertList.length === 0" class="empty-state">
        <el-empty description="暂无匹配的专家">
          <el-text type="info">请联系工商联为您配置专家</el-text>
        </el-empty>
      </div>

      <div v-else class="expert-grid">
        <el-card
          v-for="expert in expertList"
          :key="expert.id"
          class="expert-card"
          shadow="hover"
        >
          <template #header>
            <div class="card-header">
              <span class="expert-name">{{ expert.Expert?.real_name }}</span>
              <el-tag :type="getLevelType(expert.Expert?.level)">
                {{ getLevelText(expert.Expert?.level) }}
              </el-tag>
            </div>
          </template>

          <div class="expert-info">
            <div class="info-item">
              <el-icon><Briefcase /></el-icon>
              <span class="label">专家特长：</span>
              <span class="value">{{ expert.Expert?.specialties || '暂无' }}</span>
            </div>

            <div class="info-item">
              <el-icon><Message /></el-icon>
              <span class="label">邮箱：</span>
              <span class="value">{{ expert.Expert?.email || '暂无' }}</span>
            </div>

            <div class="info-item">
              <el-icon><Phone /></el-icon>
              <span class="label">电话：</span>
              <span class="value">{{ expert.Expert?.phone || '暂无' }}</span>
            </div>

            <div class="info-item">
              <el-icon><Calendar /></el-icon>
              <span class="label">匹配时间：</span>
              <span class="value">{{ formatDate(expert.created_at) }}</span>
            </div>

            <div class="info-item">
              <el-icon><TrendCharts /></el-icon>
              <span class="label">匹配度：</span>
              <el-rate
                v-model="expert.match_score"
                disabled
                show-score
                :max="5"
                score-template="{value}分"
              />
            </div>
          </div>

          <div class="card-footer">
            <el-button type="primary" size="small" @click="showFeedbackDialog(expert)">
              <el-icon><ChatLineRound /></el-icon>
              评价专家
            </el-button>
            <el-button type="warning" size="small" @click="handleReplaceRequest(expert)">
              <el-icon><RefreshRight /></el-icon>
              申请更换
            </el-button>
          </div>
        </el-card>
      </div>
    </el-card>

    <!-- 评价对话框 -->
    <el-dialog
      title="评价专家"
      v-model="feedbackVisible"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="feedbackForm" :rules="feedbackRules" ref="feedbackFormRef" label-width="80px">
        <el-form-item label="专家">
          <el-text>{{ currentExpert?.Expert?.real_name }}</el-text>
        </el-form-item>

        <el-form-item label="评分" prop="rating">
          <el-rate v-model="feedbackForm.rating" :max="5" show-text />
        </el-form-item>

        <el-form-item label="是否匹配" prop="is_matched">
          <el-radio-group v-model="feedbackForm.is_matched">
            <el-radio :value="true">匹配</el-radio>
            <el-radio :value="false">不匹配</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="评价内容" prop="feedback">
          <el-input
            v-model="feedbackForm.feedback"
            type="textarea"
            :rows="5"
            placeholder="请输入对专家的评价..."
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="feedbackVisible = false">取消</el-button>
        <el-button type="primary" @click="submitFeedback" :loading="submitting">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getExpertsByCompany } from '@/api/matching'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const expertList = ref([])
const feedbackVisible = ref(false)
const submitting = ref(false)
const currentExpert = ref(null)
const feedbackFormRef = ref(null)

const feedbackForm = reactive({
  rating: 5,
  is_matched: true,
  feedback: ''
})

const feedbackRules = {
  rating: [{ required: true, message: '请选择评分', trigger: 'change' }],
  is_matched: [{ required: true, message: '请选择是否匹配', trigger: 'change' }],
  feedback: [{ required: true, message: '请输入评价内容', trigger: 'blur' }]
}

const getLevelText = (level) => {
  const levels = { junior: '初级', intermediate: '中级', senior: '高级' }
  return levels[level] || '未知'
}

const getLevelType = (level) => {
  const types = { junior: 'info', intermediate: 'warning', senior: 'danger' }
  return types[level] || 'info'
}

const formatDate = (dateString) => {
  if (!dateString) return '未知'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const fetchExperts = async () => {
  loading.value = true
  try {
    const res = await getExpertsByCompany(userStore.userId)
    expertList.value = (res.matchings || []).map(m => ({
      ...m,
      match_score: Math.floor((m.match_score || 0) / 20) // 转换为5分制
    }))
  } catch (error) {
    ElMessage.error('获取专家列表失败')
  } finally {
    loading.value = false
  }
}

const showFeedbackDialog = (expert) => {
  currentExpert.value = expert
  feedbackForm.rating = 5
  feedbackForm.is_matched = true
  feedbackForm.feedback = ''
  feedbackVisible.value = true
}

const submitFeedback = async () => {
  if (!feedbackFormRef.value) return

  await feedbackFormRef.value.validate(async (valid) => {
    if (!valid) return

    ElMessage.info('评价功能开发中...')
    feedbackVisible.value = false
  })
}

const handleReplaceRequest = (expert) => {
  ElMessageBox.confirm(
    `确定要申请更换专家【${expert.Expert?.real_name}】吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.info('更换申请功能开发中...')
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

.page-title {
  font-size: 20px;
  color: #333;
  margin-bottom: 20px;
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}

.expert-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.expert-card {
  transition: transform 0.3s;
}

.expert-card:hover {
  transform: translateY(-5px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.expert-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.expert-info {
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
