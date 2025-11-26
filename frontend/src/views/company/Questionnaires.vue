<template>
  <div class="page-container">
    <h2 class="page-title">问卷填报</h2>

    <!-- 问卷列表 -->
    <el-card v-loading="loading">
      <div v-if="questionnaireList.length === 0" class="empty-state">
        <el-empty description="暂无可填写的问卷">
          <el-text type="info">请等待工商联发布问卷</el-text>
        </el-empty>
      </div>

      <div v-else class="questionnaire-grid">
        <el-card
          v-for="questionnaire in questionnaireList"
          :key="questionnaire.id"
          class="questionnaire-card"
          shadow="hover"
        >
          <template #header>
            <div class="card-header">
              <span class="questionnaire-title">{{ questionnaire.title }}</span>
              <el-tag :type="getStatusTagType(questionnaire.submissionStatus)">
                {{ questionnaire.submissionStatus === 'submitted' ? '已提交' : '未提交' }}
              </el-tag>
            </div>
          </template>

          <div class="questionnaire-info">
            <div class="info-item">
              <el-icon><Calendar /></el-icon>
              <span class="label">年份：</span>
              <span class="value">{{ questionnaire.year }}</span>
            </div>

            <div class="info-item">
              <el-icon><Document /></el-icon>
              <span class="label">问题数：</span>
              <span class="value">{{ questionnaire.Questions?.length || 0 }} 题</span>
            </div>

            <div class="info-item">
              <el-icon><Clock /></el-icon>
              <span class="label">发布时间：</span>
              <span class="value">{{ formatDate(questionnaire.updated_at) }}</span>
            </div>

            <div v-if="questionnaire.description" class="description">
              <el-text type="info">{{ questionnaire.description }}</el-text>
            </div>
          </div>

          <div class="card-footer">
            <el-button
              type="primary"
              size="small"
              @click="handleFillQuestionnaire(questionnaire)"
              :disabled="questionnaire.submissionStatus === 'submitted'"
            >
              <el-icon><Edit /></el-icon>
              {{ questionnaire.submissionStatus === 'submitted' ? '已提交' : '填写问卷' }}
            </el-button>
            <el-button
              v-if="questionnaire.submissionStatus === 'submitted'"
              type="success"
              size="small"
              @click="handleViewSubmission(questionnaire)"
            >
              <el-icon><View /></el-icon>
              查看提交
            </el-button>
          </div>
        </el-card>
      </div>
    </el-card>

    <!-- 填写问卷对话框 -->
    <el-dialog
      :title="currentQuestionnaire?.title"
      v-model="fillDialogVisible"
      width="800px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div v-if="currentQuestionnaire" class="fill-container">
        <el-alert
          title="请认真填写问卷，提交后不可修改"
          type="warning"
          :closable="false"
          style="margin-bottom: 20px;"
        />

        <p class="questionnaire-desc">{{ currentQuestionnaire.description }}</p>

        <el-form :model="responseForm" ref="responseFormRef" label-position="top">
          <div
            v-for="(question, index) in currentQuestionnaire.Questions"
            :key="question.id"
            class="question-block"
          >
            <div class="question-title">
              <span class="q-number">{{ index + 1 }}.</span>
              <span>{{ question.question_text }}</span>
              <el-tag size="small" style="margin-left: 10px;">
                {{ getQuestionTypeText(question.question_type) }}
              </el-tag>
            </div>

            <!-- 单选题 -->
            <el-form-item
              v-if="question.question_type === 'single_choice'"
              :prop="`answers.${question.id}`"
              :rules="[{ required: true, message: '请选择答案', trigger: 'change' }]"
            >
              <el-radio-group v-model="responseForm.answers[question.id]">
                <el-radio
                  v-for="(option, optIndex) in question.options"
                  :key="optIndex"
                  :value="option"
                  style="display: block; margin: 10px 0;"
                >
                  {{ String.fromCharCode(65 + optIndex) }}. {{ option }}
                </el-radio>
              </el-radio-group>
            </el-form-item>

            <!-- 多选题 -->
            <el-form-item
              v-if="question.question_type === 'multiple_choice'"
              :prop="`answers.${question.id}`"
              :rules="[{ required: true, message: '请选择答案', trigger: 'change', type: 'array' }]"
            >
              <el-checkbox-group v-model="responseForm.answers[question.id]">
                <el-checkbox
                  v-for="(option, optIndex) in question.options"
                  :key="optIndex"
                  :value="option"
                  style="display: block; margin: 10px 0;"
                >
                  {{ String.fromCharCode(65 + optIndex) }}. {{ option }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <!-- 简答题 -->
            <el-form-item
              v-if="question.question_type === 'text'"
              :prop="`answers.${question.id}`"
              :rules="[{ required: true, message: '请输入答案', trigger: 'blur' }]"
            >
              <el-input
                v-model="responseForm.answers[question.id]"
                type="textarea"
                :rows="4"
                placeholder="请输入您的答案..."
              />
            </el-form-item>

            <!-- 评分题 -->
            <el-form-item
              v-if="question.question_type === 'score'"
              :prop="`answers.${question.id}`"
              :rules="[{ required: true, message: '请评分', trigger: 'change' }]"
            >
              <div style="display: flex; align-items: center;">
                <el-rate
                  v-model="responseForm.answers[question.id]"
                  :max="Math.min(question.max_score || 5, 10)"
                  show-score
                  score-template="{value}分"
                />
                <el-text type="info" style="margin-left: 15px;">
                  (最高 {{ question.max_score || 5 }} 分)
                </el-text>
              </div>
            </el-form-item>
          </div>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="fillDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitResponse" :loading="submitting">
          提交问卷
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看提交对话框 -->
    <el-dialog
      title="我的答卷"
      v-model="viewDialogVisible"
      width="800px"
    >
      <div v-if="viewSubmission" class="view-container">
        <div
          v-for="(item, index) in viewSubmission.responses"
          :key="index"
          class="view-question"
        >
          <div class="question-title">
            <span class="q-number">{{ index + 1 }}.</span>
            <span>{{ item.question_text }}</span>
          </div>
          <div class="answer-content">
            <el-tag type="success">我的答案：</el-tag>
            <span class="answer-text">{{ formatAnswer(item.answer, item.question_type) }}</span>
          </div>
        </div>

        <el-divider />

        <div class="submission-info">
          <el-text type="info">提交时间：{{ formatDate(viewSubmission.submitted_at) }}</el-text>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPublishedQuestionnaires, checkSubmissionStatus, submitResponse, getMyResponses } from '@/api/response'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const questionnaireList = ref([])
const fillDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const submitting = ref(false)
const currentQuestionnaire = ref(null)
const viewSubmission = ref(null)
const responseFormRef = ref(null)

const responseForm = reactive({
  answers: {}
})

const getQuestionTypeText = (type) => {
  const types = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    text: '简答题',
    score: '评分题'
  }
  return types[type] || '未知'
}

const getStatusTagType = (status) => {
  return status === 'submitted' ? 'success' : 'warning'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const formatAnswer = (answer, questionType) => {
  if (questionType === 'multiple_choice') {
    return Array.isArray(answer) ? answer.join(', ') : answer
  }
  return answer
}

const fetchQuestionnaires = async () => {
  loading.value = true
  try {
    const res = await getPublishedQuestionnaires()
    const questionnaires = res.questionnaires || []

    // 检查每个问卷的提交状态
    for (const questionnaire of questionnaires) {
      try {
        const statusRes = await checkSubmissionStatus(questionnaire.id)
        questionnaire.submissionStatus = statusRes.submitted ? 'submitted' : 'not_submitted'
      } catch (error) {
        questionnaire.submissionStatus = 'not_submitted'
      }
    }

    questionnaireList.value = questionnaires
  } catch (error) {
    ElMessage.error('获取问卷列表失败')
  } finally {
    loading.value = false
  }
}

const handleFillQuestionnaire = (questionnaire) => {
  currentQuestionnaire.value = questionnaire

  // 初始化答案对象
  responseForm.answers = {}
  questionnaire.Questions.forEach(q => {
    if (q.question_type === 'multiple_choice') {
      responseForm.answers[q.id] = []
    } else if (q.question_type === 'score') {
      responseForm.answers[q.id] = 0
    } else {
      responseForm.answers[q.id] = ''
    }
  })

  fillDialogVisible.value = true
}

const handleSubmitResponse = async () => {
  if (!responseFormRef.value) return

  await responseFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.warning('请完成所有必填项')
      return
    }

    ElMessageBox.confirm(
      '确定要提交问卷吗？提交后将不可修改。',
      '确认提交',
      {
        confirmButtonText: '确定提交',
        cancelButtonText: '再检查一下',
        type: 'warning'
      }
    ).then(async () => {
      submitting.value = true
      try {
        // 构造提交数据
        const responses = currentQuestionnaire.value.Questions.map(q => ({
          question_id: q.id,
          question_text: q.question_text,
          question_type: q.question_type,
          answer: responseForm.answers[q.id]
        }))

        await submitResponse({
          questionnaire_id: currentQuestionnaire.value.id,
          responses
        })

        ElMessage.success('问卷提交成功')
        fillDialogVisible.value = false
        fetchQuestionnaires()
      } catch (error) {
        ElMessage.error('提交失败，请重试')
      } finally {
        submitting.value = false
      }
    }).catch(() => {
      // 用户取消
    })
  })
}

const handleViewSubmission = async (questionnaire) => {
  try {
    const res = await getMyResponses(questionnaire.id)
    viewSubmission.value = res.response
    viewDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取答卷失败')
  }
}

onMounted(() => {
  fetchQuestionnaires()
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

.questionnaire-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.questionnaire-card {
  transition: transform 0.3s;
}

.questionnaire-card:hover {
  transform: translateY(-5px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.questionnaire-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.questionnaire-info {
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
}

.description {
  margin-top: 10px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 14px;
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

.fill-container {
  max-height: 600px;
  overflow-y: auto;
  padding: 10px;
}

.questionnaire-desc {
  text-align: center;
  color: #606266;
  margin-bottom: 20px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.question-block {
  margin-bottom: 30px;
  padding: 20px;
  background: #f9fafc;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.question-title {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 15px;
}

.q-number {
  color: #409eff;
  font-weight: bold;
  margin-right: 5px;
}

.view-container {
  padding: 10px;
}

.view-question {
  margin-bottom: 25px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
}

.answer-content {
  margin-top: 10px;
  margin-left: 30px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.answer-text {
  color: #303133;
  flex: 1;
  padding: 5px 0;
}

.submission-info {
  text-align: center;
  padding: 10px;
}
</style>
