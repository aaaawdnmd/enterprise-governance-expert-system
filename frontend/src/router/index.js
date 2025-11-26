import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { title: '登录' }
  },
  // 工商联路由
  {
    path: '/federation',
    component: () => import('@/views/federation/Layout.vue'),
    meta: { requiresAuth: true, userType: 'federation' },
    children: [
      {
        path: '',
        redirect: '/federation/dashboard'
      },
      {
        path: 'dashboard',
        name: 'FederationDashboard',
        component: () => import('@/views/federation/Dashboard.vue'),
        meta: { title: '工商联 - 首页' }
      },
      {
        path: 'questionnaires',
        name: 'QuestionnaireManagement',
        component: () => import('@/views/federation/QuestionnaireManagement.vue'),
        meta: { title: '问卷管理' }
      },
      {
        path: 'experts',
        name: 'ExpertManagement',
        component: () => import('@/views/federation/ExpertManagement.vue'),
        meta: { title: '专家管理' }
      },
      {
        path: 'companies',
        name: 'CompanyManagement',
        component: () => import('@/views/federation/CompanyManagement.vue'),
        meta: { title: '企业管理' }
      },
      {
        path: 'matching',
        name: 'MatchingManagement',
        component: () => import('@/views/federation/MatchingManagement.vue'),
        meta: { title: '匹配管理' }
      },
      {
        path: 'reports',
        name: 'FederationReports',
        component: () => import('@/views/federation/Reports.vue'),
        meta: { title: '报告管理' }
      }
    ]
  },
  // 企业用户路由
  {
    path: '/company',
    component: () => import('@/views/company/Layout.vue'),
    meta: { requiresAuth: true, userType: 'company' },
    children: [
      {
        path: '',
        redirect: '/company/dashboard'
      },
      {
        path: 'dashboard',
        name: 'CompanyDashboard',
        component: () => import('@/views/company/Dashboard.vue'),
        meta: { title: '企业 - 首页' }
      },
      {
        path: 'questionnaires',
        name: 'CompanyQuestionnaires',
        component: () => import('@/views/company/Questionnaires.vue'),
        meta: { title: '问卷填报' }
      },
      {
        path: 'questionnaires/:id/fill',
        name: 'FillQuestionnaire',
        component: () => import('@/views/company/FillQuestionnaire.vue'),
        meta: { title: '填写问卷' }
      },
      {
        path: 'experts',
        name: 'CompanyExperts',
        component: () => import('@/views/company/Experts.vue'),
        meta: { title: '我的专家' }
      },
      {
        path: 'reports',
        name: 'CompanyReports',
        component: () => import('@/views/company/Reports.vue'),
        meta: { title: '我的报告' }
      }
    ]
  },
  // 专家用户路由
  {
    path: '/expert',
    component: () => import('@/views/expert/Layout.vue'),
    meta: { requiresAuth: true, userType: 'expert' },
    children: [
      {
        path: '',
        redirect: '/expert/dashboard'
      },
      {
        path: 'dashboard',
        name: 'ExpertDashboard',
        component: () => import('@/views/expert/Dashboard.vue'),
        meta: { title: '专家 - 首页' }
      },
      {
        path: 'companies',
        name: 'ExpertCompanies',
        component: () => import('@/views/expert/Companies.vue'),
        meta: { title: '匹配企业' }
      },
      {
        path: 'companies/:id/counsel',
        name: 'CounselCompany',
        component: () => import('@/views/expert/CounselCompany.vue'),
        meta: { title: '企业辅导' }
      },
      {
        path: 'evaluations',
        name: 'ExpertEvaluations',
        component: () => import('@/views/expert/Evaluations.vue'),
        meta: { title: '评级管理' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 专家系统` : '专家系统'

  // 需要登录的路由
  if (to.meta.requiresAuth) {
    if (!userStore.isLoggedIn) {
      next('/login')
      return
    }

    // 检查用户类型
    if (to.meta.userType && to.meta.userType !== userStore.userType) {
      next(`/${userStore.userType}`)
      return
    }
  }

  // 已登录用户访问登录页，重定向到对应首页
  if (to.path === '/login' && userStore.isLoggedIn) {
    next(`/${userStore.userType}`)
    return
  }

  next()
})

export default router
