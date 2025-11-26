# 专家系统项目

## 项目简介
这是一个企业治理评价专家系统，支持工商联、企业和专家三类用户的协同工作。

## 技术栈

### 前端
- Vue 3
- Element Plus
- Vue Router
- Pinia (状态管理)
- Axios (HTTP请求)
- Vite

### 后端
- Node.js
- Express
- MySQL
- JWT (用户认证)
- Sequelize (ORM)
- bcrypt (密码加密)

## 项目结构

```
expert-system/
├── backend/          # 后端代码
│   ├── src/
│   │   ├── config/      # 配置文件
│   │   ├── controllers/ # 控制器
│   │   ├── middlewares/ # 中间件
│   │   ├── models/      # 数据模型
│   │   ├── routes/      # 路由
│   │   ├── utils/       # 工具函数
│   │   └── app.js       # 主应用
│   ├── init.sql         # 数据库初始化脚本
│   └── package.json
│
├── frontend/         # 前端代码
│   ├── src/
│   │   ├── api/         # API 接口
│   │   ├── components/  # 公共组件
│   │   ├── router/      # 路由配置
│   │   ├── stores/      # 状态管理
│   │   ├── utils/       # 工具函数
│   │   ├── views/       # 页面组件
│   │   ├── App.vue      # 根组件
│   │   └── main.js      # 入口文件
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── docs/             # 项目文档
│   ├── database-design.md  # 数据库设计
│   ├── DEPLOYMENT.md       # 部署文档
│   └── QUICKSTART.md       # 快速启动
│
└── README.md         # 项目说明
```

## 功能模块

### 1. 用户管理
- 三种用户类型：工商联用户、企业用户、专家用户
- 每种用户分为：初级、中级、高级
- 独立的登录界面和权限控制

### 2. 工商联功能
- ✅ 设计评价问卷
- ✅ 管理专家信息，建立专家库
- ✅ 企业-专家匹配（每个企业3-5个专家）
- ✅ 对企业填报信息评价打分、评级
- ✅ 对专家工作进行评级
- ✅ 企业管理
- ✅ 生成报告：自评报告、评价报告、年度治理报告

### 3. 企业用户功能
- ✅ 填报评价问卷
- ✅ 查看自评报告
- ✅ 对专家治理效果评价
- ✅ 申请更换不匹配的专家

### 4. 专家用户功能
- ✅ 查看匹配的企业
- ✅ 选择企业进行辅导
- ✅ 对企业进行调研走访
- ✅ 填报治理问卷
- ✅ 对企业进行评级

## 快速开始

### 环境要求
- Node.js 16.x 或更高版本
- MySQL 5.7 或更高版本
- npm 或 yarn

### 安装步骤

**1. 克隆项目（或直接使用 D:\expert-system 目录）**

**2. 初始化数据库**

```bash
mysql -u root -p < backend/init.sql
```

**3. 安装并启动后端**

```bash
cd backend
npm install
# 复制并配置 .env 文件
copy .env.example .env
# 编辑 .env 文件，配置数据库连接
npm run dev
```

**4. 安装并启动前端**

```bash
cd frontend
npm install
npm run dev
```

**5. 访问系统**

浏览器打开：http://localhost:5173

### 测试账号

| 用户类型 | 用户名 | 密码 | 说明 |
|---------|--------|------|------|
| 工商联 | federation_admin | admin123 | 管理员权限 |
| 企业 | company_001 | company123 | 科技有限公司 |
| 企业 | company_002 | company123 | 制造有限公司 |
| 专家 | expert_001 | expert123 | 企业管理专家 |
| 专家 | expert_002 | expert123 | 财务管理专家 |
| 专家 | expert_003 | expert123 | 人力资源专家 |

## 文档

- [快速启动指南](docs/QUICKSTART.md)
- [部署文档](docs/DEPLOYMENT.md)
- [数据库设计](docs/database-design.md)

## 主要 API 接口

### 认证接口
- POST `/api/auth/login` - 用户登录
- POST `/api/auth/register` - 注册用户（工商联）
- GET `/api/auth/me` - 获取当前用户信息

### 问卷接口
- GET `/api/questionnaires` - 获取问卷列表
- GET `/api/questionnaires/:id` - 获取问卷详情
- POST `/api/questionnaires` - 创建问卷（工商联）
- PUT `/api/questionnaires/:id/publish` - 发布问卷（工商联）

### 用户接口
- GET `/api/users` - 获取用户列表（工商联）
- GET `/api/users/experts` - 获取专家列表
- GET `/api/users/companies` - 获取企业列表

### 匹配接口
- POST `/api/matching` - 创建匹配（工商联）
- POST `/api/matching/batch` - 批量创建匹配（工商联）
- GET `/api/matching/company/:companyId` - 获取企业的匹配专家
- GET `/api/matching/expert/:expertId` - 获取专家的匹配企业

### 填报接口
- POST `/api/responses/submit` - 提交问卷答案（企业）
- GET `/api/responses/company/:companyId` - 获取企业填报记录
- GET `/api/responses/questionnaire/:questionnaireId` - 获取问卷的所有企业填报

### 报告接口
- POST `/api/reports/self-evaluation` - 生成企业自评报告
- POST `/api/reports/federation-evaluation` - 生成工商联评价报告
- POST `/api/reports/annual-governance` - 生成年度治理报告
- GET `/api/reports` - 获取报告列表

## 项目特点

1. **前后端分离**：Vue 3 + Express 架构，开发效率高
2. **权限控制完善**：三种用户类型，不同的登录界面和功能权限
3. **RESTful API**：标准的 API 设计，易于扩展
4. **响应式布局**：基于 Element Plus，界面美观易用
5. **安全性**：JWT 认证，bcrypt 密码加密
6. **可扩展**：模块化设计，易于添加新功能

## 下一步开发建议

1. 完善问卷设计器，支持可视化创建问题
2. 实现报告模板系统
3. 添加数据可视化图表
4. 实现文件上传功能
5. 添加消息通知系统
6. 完善权限细化管理
7. 支持数据导出（Excel）
8. 添加单元测试

## 技术支持

- Vue 3: https://cn.vuejs.org/
- Element Plus: https://element-plus.org/zh-CN/
- Express: https://expressjs.com/
- Sequelize: https://sequelize.org/

## 开发者
- 创建日期：2025-11-25
- 技术栈：Vue 3 + Element Plus + Node.js + Express + MySQL

## 许可证
MIT License
