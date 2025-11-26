import request from '@/utils/request'

// 获取已发布的问卷列表
export const getPublishedQuestionnaires = () => {
  return request({
    url: '/questionnaires',
    method: 'get',
    params: { status: 'published' }
  })
}

// 提交问卷答案
export const submitResponse = (data) => {
  return request({
    url: '/responses/submit',
    method: 'post',
    data
  })
}

// 检查是否已填报
export const checkSubmitted = (questionnaireId) => {
  return request({
    url: `/responses/check/${questionnaireId}`,
    method: 'get'
  })
}

// 检查提交状态
export const checkSubmissionStatus = (questionnaireId) => {
  return request({
    url: `/responses/check/${questionnaireId}`,
    method: 'get'
  })
}

// 获取我的答卷
export const getMyResponses = (questionnaireId) => {
  return request({
    url: `/responses/my/${questionnaireId}`,
    method: 'get'
  })
}

// 获取企业填报记录
export const getResponsesByCompany = (companyId, questionnaireId) => {
  const url = companyId ? `/responses/company/${companyId}` : '/responses/company'
  return request({
    url,
    method: 'get',
    params: questionnaireId ? { questionnaire_id: questionnaireId } : {}
  })
}

// 获取问卷的所有企业填报
export const getResponsesByQuestionnaire = (questionnaireId) => {
  return request({
    url: `/responses/questionnaire/${questionnaireId}`,
    method: 'get'
  })
}
