import request from '@/utils/request'

// 获取问卷列表
export const getQuestionnaireList = (params) => {
  return request({
    url: '/questionnaires',
    method: 'get',
    params
  })
}

// 获取问卷详情
export const getQuestionnaireById = (id) => {
  return request({
    url: `/questionnaires/${id}`,
    method: 'get'
  })
}

// 创建问卷
export const createQuestionnaire = (data) => {
  return request({
    url: '/questionnaires',
    method: 'post',
    data
  })
}

// 更新问卷
export const updateQuestionnaire = (id, data) => {
  return request({
    url: `/questionnaires/${id}`,
    method: 'put',
    data
  })
}

// 发布问卷
export const publishQuestionnaire = (id) => {
  return request({
    url: `/questionnaires/${id}/publish`,
    method: 'put'
  })
}

// 删除问卷
export const deleteQuestionnaire = (id) => {
  return request({
    url: `/questionnaires/${id}`,
    method: 'delete'
  })
}
