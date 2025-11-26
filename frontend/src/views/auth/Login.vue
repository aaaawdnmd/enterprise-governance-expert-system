<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1>企业治理评价专家系统</h1>
        <p>请选择用户类型登录</p>
      </div>

      <el-tabs v-model="userType" class="login-tabs">
        <el-tab-pane label="工商联用��" name="federation">
          <div class="tab-icon">🏛️</div>
        </el-tab-pane>
        <el-tab-pane label="企业用户" name="company">
          <div class="tab-icon">🏢</div>
        </el-tab-pane>
        <el-tab-pane label="专家用户" name="expert">
          <div class="tab-icon">👨‍🏫</div>
        </el-tab-pane>
      </el-tabs>

      <el-form ref="loginFormRef" :model="loginForm" :rules="rules" class="login-form">
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            prefix-icon="User"
            clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleLogin"
            class="login-button"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-info">
        <el-alert
          :title="getTips()"
          type="info"
          :closable="false"
          show-icon
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const userType = ref('federation')
const loading = ref(false)
const loginFormRef = ref(null)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

const getTips = () => {
  const tips = {
    federation: '工商联用户可以管理问卷、专家、企业，并生成各类报告',
    company: '企业用户可以填报问卷、查看报告、评价专家',
    expert: '专家用户可以辅导企业、进行评级、填报治理问卷'
  }
  return tips[userType.value]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      await userStore.login(loginForm)

      // 根据用户类型跳转到不同页面
      const userTypeFromStore = userStore.userType
      router.push(`/${userTypeFromStore}/dashboard`)
    } catch (error) {
      console.error('登录失败:', error)
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  width: 450px;
  padding: 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 10px;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-tabs {
  margin-bottom: 20px;
}

.tab-icon {
  font-size: 48px;
  text-align: center;
  padding: 20px 0;
}

.login-form {
  margin-top: 20px;
}

.login-button {
  width: 100%;
}

.login-info {
  margin-top: 20px;
}

:deep(.el-tabs__item) {
  font-size: 16px;
}

:deep(.el-alert__title) {
  font-size: 13px;
  line-height: 1.6;
}
</style>
