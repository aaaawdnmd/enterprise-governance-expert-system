<template>
  <div class="page-container">
    <div class="page-header">
      <h2>问卷管理</h2>
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        创建问卷
      </el-button>
    </div>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :inline="true">
        <el-form-item label="年份">
          <el-select v-model="searchForm.year" placeholder="请选择" clearable style="width: 120px">
            <el-option v-for="year in yearOptions" :key="year" :label="year" :value="year" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchQuestionnaires">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 问卷列表 -->
    <el-card class="table-card">
      <el-table :data="questionnaireList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="问卷标题" min-width="200" />
        <el-table-column prop="year" label="年份" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="问题数" width="100">
          <template #default="{ row }">
            {{ row.Questions?.length || 0 }}
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="showEditDialog(row)">编辑</el-button>
            <el-button
              v-if="row.status === 'draft'"
              type="success"
              size="small"
              @click="handlePublish(row)"
            >
              发布
            </el-button>
            <el-button type="info" size="small" @click="showPreview(row)">预览</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 创建/编辑问卷对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="900px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form :model="questionnaireForm" :rules="rules" ref="questionnaireFormRef" label-width="100px">
        <el-form-item label="问卷标题" prop="title">
          <el-input v-model="questionnaireForm.title" placeholder="请输入问卷标题" />
        </el-form-item>

        <el-form-item label="年份" prop="year">
          <el-select v-model="questionnaireForm.year" placeholder="请选择年份" style="width: 100%">
            <el-option v-for="year in yearOptions" :key="year" :label="year" :value="year" />
          </el-select>
        </el-form-item>

        <el-form-item label="问卷描述" prop="description">
          <el-input
            v-model="questionnaireForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入问卷描述"
          />
        </el-form-item>

        <el-divider>问题列表</el-divider>

        <div class="questions-container">
          <div
            v-for="(question, index) in questionnaireForm.questions"
            :key="index"
            class="question-item"
          >
            <div class="question-header">
              <span class="question-number">问题 {{ index + 1 }}</span>
              <el-button
                type="danger"
                size="small"
                :icon="Delete"
                circle
                @click="removeQuestion(index)"
              />
            </div>

            <el-form-item label="问题类型">
              <el-select v-model="question.question_type" placeholder="请选择" style="width: 200px">
                <el-option label="单选题" value="single_choice" />
                <el-option label="多选题" value="multiple_choice" />
                <el-option label="简答题" value="text" />
                <el-option label="评分题" value="score" />
              </el-select>
            </el-form-item>

            <el-form-item label="问题内容">
              <el-input
                v-model="question.question_text"
                type="textarea"
                :rows="2"
                placeholder="请输入问题内容"
              />
            </el-form-item>

            <el-form-item
              v-if="question.question_type === 'single_choice' || question.question_type === 'multiple_choice'"
              label="选项"
            >
              <div class="options-container">
                <div v-for="(option, optIndex) in question.options" :key="optIndex" class="option-item">
                  <el-input
                    v-model="question.options[optIndex]"
                    placeholder="请输入选项内容"
                    style="width: 400px;"
                  />
                  <el-button
                    type="danger"
                    size="small"
                    :icon="Delete"
                    circle
                    @click="removeOption(index, optIndex)"
                  />
                </div>
                <el-button type="primary" size="small" @click="addOption(index)">
                  <el-icon><Plus /></el-icon>
                  添加选项
                </el-button>
              </div>
            </el-form-item>

            <el-form-item v-if="question.question_type === 'score'" label="最高分数">
              <el-input-number v-model="question.max_score" :min="1" :max="100" />
            </el-form-item>
          </div>

          <el-button type="primary" @click="addQuestion" style="width: 100%;">
            <el-icon><Plus /></el-icon>
            添加问题
          </el-button>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">保存</el-button>
      </template>
    </el-dialog>

    <!-- 预览对话框 -->
    <el-dialog title="问卷预览" v-model="previewVisible" width="700px">
      <div v-if="previewData" class="preview-container">
        <h2>{{ previewData.title }}</h2>
        <p class="preview-desc">{{ previewData.description }}</p>
        <el-divider />

        <div v-for="(question, index) in previewData.Questions" :key="question.id" class="preview-question">
          <div class="question-title">
            <span class="q-number">{{ index + 1 }}.</span>
            <span>{{ question.question_text }}</span>
            <el-tag size="small" style="margin-left: 10px;">
              {{ getQuestionTypeText(question.question_type) }}
            </el-tag>
          </div>

          <div class="question-options" v-if="question.options && question.options.length > 0">
            <div
              v-for="(option, optIndex) in question.options"
              :key="optIndex"
              class="option"
            >
              {{ String.fromCharCode(65 + optIndex) }}. {{ option }}
            </div>
          </div>

          <div v-if="question.question_type === 'text'" class="text-answer">
            <el-input type="textarea" :rows="3" placeholder="请输入答案..." disabled />
          </div>

          <div v-if="question.question_type === 'score'" class="score-answer">
            <el-rate :max="5" disabled />
            <span style="margin-left: 10px;">最高 {{ question.max_score }} 分</span>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete } from '@element-plus/icons-vue'
import {
  getQuestionnaireList,
  createQuestionnaire,
  updateQuestionnaire,
  publishQuestionnaire,
  deleteQuestionnaire,
  getQuestionnaireById
} from '@/api/questionnaire'

const loading = ref(false)
const questionnaireList = ref([])
const dialogVisible = ref(false)
const previewVisible = ref(false)
const submitting = ref(false)
const isEdit = ref(false)
const questionnaireFormRef = ref(null)
const previewData = ref(null)

const currentYear = new Date().getFullYear()
const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i)

const searchForm = reactive({
  year: '',
  status: ''
})

const questionnaireForm = reactive({
  id: null,
  title: '',
  year: currentYear,
  description: '',
  questions: []
})

const rules = {
  title: [{ required: true, message: '请输入问卷标题', trigger: 'blur' }],
  year: [{ required: true, message: '请选择年份', trigger: 'change' }]
}

const dialogTitle = ref('创建问卷')

const getStatusText = (status) => {
  const statuses = {
    draft: '草稿',
    published: '已发布',
    closed: '已关闭'
  }
  return statuses[status] || '未知'
}

const getStatusType = (status) => {
  const types = {
    draft: 'info',
    published: 'success',
    closed: 'danger'
  }
  return types[status] || 'info'
}

const getQuestionTypeText = (type) => {
  const types = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    text: '简答题',
    score: '评分题'
  }
  return types[type] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const fetchQuestionnaires = async () => {
  loading.value = true
  try {
    const params = {
      year: searchForm.year || undefined,
      status: searchForm.status || undefined
    }
    const res = await getQuestionnaireList(params)
    questionnaireList.value = res.questionnaires || []
  } catch (error) {
    ElMessage.error('获取问卷列表失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.year = ''
  searchForm.status = ''
  fetchQuestionnaires()
}

const showAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '创建问卷'
  resetForm()
  dialogVisible.value = true
}

const showEditDialog = async (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑问卷'

  try {
    const res = await getQuestionnaireById(row.id)
    const questionnaire = res.questionnaire

    Object.assign(questionnaireForm, {
      id: questionnaire.id,
      title: questionnaire.title,
      year: questionnaire.year,
      description: questionnaire.description || '',
      questions: (questionnaire.Questions || []).map(q => ({
        id: q.id,
        question_text: q.question_text,
        question_type: q.question_type,
        options: q.options || [],
        max_score: q.max_score || 10
      }))
    })

    dialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取问卷详情失败')
  }
}

const resetForm = () => {
  Object.assign(questionnaireForm, {
    id: null,
    title: '',
    year: currentYear,
    description: '',
    questions: []
  })
  if (questionnaireFormRef.value) {
    questionnaireFormRef.value.clearValidate()
  }
}

const addQuestion = () => {
  questionnaireForm.questions.push({
    question_text: '',
    question_type: 'single_choice',
    options: ['选项1', '选项2'],
    max_score: 10
  })
}

const removeQuestion = (index) => {
  questionnaireForm.questions.splice(index, 1)
}

const addOption = (questionIndex) => {
  const question = questionnaireForm.questions[questionIndex]
  question.options.push(`选项${question.options.length + 1}`)
}

const removeOption = (questionIndex, optionIndex) => {
  questionnaireForm.questions[questionIndex].options.splice(optionIndex, 1)
}

const handleSubmit = async () => {
  if (!questionnaireFormRef.value) return

  await questionnaireFormRef.value.validate(async (valid) => {
    if (!valid) return

    if (questionnaireForm.questions.length === 0) {
      ElMessage.warning('请至少添加一个问题')
      return
    }

    submitting.value = true
    try {
      const data = {
        title: questionnaireForm.title,
        year: questionnaireForm.year,
        description: questionnaireForm.description,
        questions: questionnaireForm.questions.map((q, index) => ({
          question_text: q.question_text,
          question_type: q.question_type,
          options: (q.question_type === 'single_choice' || q.question_type === 'multiple_choice')
            ? q.options
            : null,
          max_score: q.question_type === 'score' ? q.max_score : 0,
          sort_order: index + 1
        }))
      }

      if (isEdit.value) {
        await updateQuestionnaire(questionnaireForm.id, data)
        ElMessage.success('问卷更新成功')
      } else {
        await createQuestionnaire(data)
        ElMessage.success('问卷创建成功')
      }

      dialogVisible.value = false
      fetchQuestionnaires()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      submitting.value = false
    }
  })
}

const handlePublish = (row) => {
  ElMessageBox.confirm('确定要发布该问卷吗？发布后企业即可填写。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await publishQuestionnaire(row.id)
      ElMessage.success('问卷发布成功')
      fetchQuestionnaires()
    } catch (error) {
      ElMessage.error('发布失败')
    }
  })
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该问卷吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteQuestionnaire(row.id)
      ElMessage.success('删除成功')
      fetchQuestionnaires()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

const showPreview = async (row) => {
  try {
    const res = await getQuestionnaireById(row.id)
    previewData.value = res.questionnaire
    previewVisible.value = true
  } catch (error) {
    ElMessage.error('获取问卷详情失败')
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

.search-card,
.table-card {
  margin-bottom: 20px;
}

.questions-container {
  max-height: 500px;
  overflow-y: auto;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.question-item {
  background: white;
  padding: 20px;
  margin-bottom: 15px;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #409eff;
}

.question-number {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

.options-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-item {
  display: flex;
  gap: 10px;
  align-items: center;
}

.preview-container {
  padding: 20px;
}

.preview-container h2 {
  text-align: center;
  color: #303133;
  margin-bottom: 10px;
}

.preview-desc {
  text-align: center;
  color: #606266;
  margin-bottom: 20px;
}

.preview-question {
  margin-bottom: 30px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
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

.question-options {
  margin-left: 30px;
}

.option {
  padding: 8px 0;
  color: #606266;
}

.text-answer,
.score-answer {
  margin-left: 30px;
  margin-top: 10px;
}
</style>
