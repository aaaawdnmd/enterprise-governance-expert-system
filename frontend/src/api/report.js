import request from '@/utils/request'

// 生成企业自评报告
export const generateSelfEvaluation = (data) => {
  return request({
    url: '/reports/self-evaluation',
    method: 'post',
    data
  })
}

// 生成工商联评价报告
export const generateFederationEvaluation = (data) => {
  return request({
    url: '/reports/federation-evaluation',
    method: 'post',
    data
  })
}

// 生成年度治理报告
export const generateAnnualGovernance = (data) => {
  return request({
    url: '/reports/annual-governance',
    method: 'post',
    data
  })
}

// 获取报告列表
export const getReportList = (params) => {
  return request({
    url: '/reports',
    method: 'get',
    params
  })
}

// 获取报告详情
export const getReportById = (id) => {
  return request({
    url: `/reports/${id}`,
    method: 'get'
  })
}
