import request from '@/utils/request'

// 创建匹配
export const createMatching = (data) => {
  return request({
    url: '/matching',
    method: 'post',
    data
  })
}

// 批量创建匹配
export const batchCreateMatching = (data) => {
  return request({
    url: '/matching/batch',
    method: 'post',
    data
  })
}

// 获取企业的匹配专家
export const getExpertsByCompany = (companyId) => {
  return request({
    url: `/matching/company/${companyId}`,
    method: 'get'
  })
}

// 获取专家的匹配企业
export const getCompaniesByExpert = (expertId) => {
  return request({
    url: `/matching/expert/${expertId}`,
    method: 'get'
  })
}

// 更换专家
export const replaceExpert = (data) => {
  return request({
    url: '/matching/replace',
    method: 'post',
    data
  })
}

// 删除匹配
export const deleteMatching = (id) => {
  return request({
    url: `/matching/${id}`,
    method: 'delete'
  })
}
