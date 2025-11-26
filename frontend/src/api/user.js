import request from '@/utils/request'

// 登录
export const login = (data) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

// 注册用户（工商联）
export const register = (data) => {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

// 获取当前用户信息
export const getCurrentUser = () => {
  return request({
    url: '/auth/me',
    method: 'get'
  })
}

// 获取用户列表
export const getUserList = (params) => {
  return request({
    url: '/users',
    method: 'get',
    params
  })
}

// 获取专家列表
export const getExpertList = (params) => {
  return request({
    url: '/users/experts',
    method: 'get',
    params
  })
}

// 获取企业列表
export const getCompanyList = (params) => {
  return request({
    url: '/users/companies',
    method: 'get',
    params
  })
}

// 更新用户信息
export const updateUser = (id, data) => {
  return request({
    url: `/users/${id}`,
    method: 'put',
    data
  })
}

// 修改密码
export const changePassword = (id, data) => {
  return request({
    url: `/users/${id}/password`,
    method: 'put',
    data
  })
}

// 删除用户
export const deleteUser = (id) => {
  return request({
    url: `/users/${id}`,
    method: 'delete'
  })
}
