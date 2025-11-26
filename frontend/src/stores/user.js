import { defineStore } from 'pinia'
import { login as loginApi, getCurrentUser } from '@/api/user'
import { ElMessage } from 'element-plus'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || 'null')
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    userType: (state) => state.userInfo?.user_type || '',
    userLevel: (state) => state.userInfo?.level || '',
    userId: (state) => state.userInfo?.id || null,
    userName: (state) => state.userInfo?.real_name || ''
  },

  actions: {
    // 登录
    async login(credentials) {
      try {
        const res = await loginApi(credentials)
        this.token = res.token
        this.userInfo = res.user

        localStorage.setItem('token', res.token)
        localStorage.setItem('userInfo', JSON.stringify(res.user))

        ElMessage.success('登录成功')
        return res
      } catch (error) {
        ElMessage.error('登录失败')
        throw error
      }
    },

    // 退出登录
    logout() {
      this.token = ''
      this.userInfo = null
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      ElMessage.success('已退出登录')
    },

    // 获取用户信息
    async fetchUserInfo() {
      try {
        const res = await getCurrentUser()
        this.userInfo = res.user
        localStorage.setItem('userInfo', JSON.stringify(res.user))
        return res.user
      } catch (error) {
        this.logout()
        throw error
      }
    }
  }
})
