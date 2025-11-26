# 专家系统 - 部署和使用指南

## 项目介绍

这是一个企业治理评价专家系统，支持工商联、企业和专家三类用户的协同工作。

### 主要功能

#### 工商联用户
- 设计和管理评价问卷
- 管理专家信息，建立专家库
- 管理企业信息
- 企业-专家智能匹配（每个企业3-5个专家）
- 对企业填报信息进行评价打分和评级
- 对专家工作进行评级
- 生成各类报告（自评报告、评价报告、年度治理报告）

#### 企业用户
- 填报评价问卷
- 查看匹配的专家信息
- 对专家治理效果进行评价
- 申请更换不匹配的专家
- 查看自评报告和评价报告

#### 专家用户
- 查看匹配的企业列表
- 对企业进行调研走访
- 填报治理问卷
- 对企业进行评级和辅导

## 技术栈

### 后端
- Node.js
- Express
- MySQL
- Sequelize ORM
- JWT 认证
- bcrypt 密码加密

### 前端
- Vue 3
- Element Plus
- Vue Router
- Pinia
- Axios
- Vite

## 环境要求

- Node.js 16.x 或更高版本
- MySQL 5.7 或更高版本
- npm 或 yarn

## 安装步骤

### 1. 数据库配置

#### 创建数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行初始化脚本
source D:\expert-system\backend\init.sql
```

或者直接在 MySQL 客户端中执行 `backend/init.sql` 文件。

### 2. 后端安装

```bash
# 进入后端目录
cd D:\expert-system\backend

# 安装依赖
npm install

# 复制环境配置文件
copy .env.example .env

# 编辑 .env 文件，配置数据库连接信息
# DB_HOST=localhost
# DB_PORT=3306
# DB_NAME=expert_system
# DB_USER=root
# DB_PASSWORD=your_password
# JWT_SECRET=your_jwt_secret_key
```

#### 启动后端服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

后端服务将在 http://localhost:3000 启动

### 3. 前端安装

```bash
# 进入前端目录
cd D:\expert-system\frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务将在 http://localhost:5173 启动

### 4. 构建生产版本

```bash
# 前端构建
cd D:\expert-system\frontend
npm run build

# 构建后的文件在 dist 目录
```

## 测试账号

系统已预置以下测试账号：

### 工商联用户
- 用户名：`federation_admin`
- 密码：`admin123`
- 权限：最高管理权限

### 企业用户
- 用户名：`company_001`
- 密码：`company123`
- 公司：科技有限公司

- 用户名：`company_002`
- 密码：`company123`
- 公司：制造有限公司

### 专家用户
- 用户名：`expert_001`
- 密码：`expert123`
- 特长：企业管理、战略规划

- 用户名：`expert_002`
- 密码：`expert123`
- 特长：财务管理、风险控制

- 用户名：`expert_003`
- 密码：`expert123`
- 特长：人力资源、组织发展

## API 接口文档

### 认证接口

#### 登录
- URL: `POST /api/auth/login`
- 请求体:
```json
{
  "username": "federation_admin",
  "password": "admin123"
}
```

#### 注册用户（需要工商联权限）
- URL: `POST /api/auth/register`
- Headers: `Authorization: Bearer <token>`

### 问卷接口

- 获取问卷列表: `GET /api/questionnaires`
- 获取问卷详情: `GET /api/questionnaires/:id`
- 创建问卷: `POST /api/questionnaires` （工商联）
- 发布问卷: `PUT /api/questionnaires/:id/publish` （工商联）

### 用户接口

- 获取用户列表: `GET /api/users` （工商联）
- 获取专家列表: `GET /api/users/experts`
- 获取企业列表: `GET /api/users/companies`

### 匹配接口

- 创建匹配: `POST /api/matching` （工商联）
- 批量创建匹配: `POST /api/matching/batch` （工商联）
- 获取企业的匹配专家: `GET /api/matching/company/:companyId`
- 获取专家的匹配企业: `GET /api/matching/expert/:expertId`

### 填报接口

- 提交问卷答案: `POST /api/responses/submit` （企业）
- 获取企业填报记录: `GET /api/responses/company/:companyId`
- 获取问卷的所有企业填报: `GET /api/responses/questionnaire/:questionnaireId`

### 报告接口

- 生成企业自评报告: `POST /api/reports/self-evaluation` （企业）
- 生成工商联评价报告: `POST /api/reports/federation-evaluation` （工商联）
- 生成年度治理报告: `POST /api/reports/annual-governance` （工商联）
- 获取报告列表: `GET /api/reports`

## 常见问题

### 1. 数据库连接失败

检查 `.env` 文件中的数据库配置是否正确，确保 MySQL 服务正在运行。

### 2. 前端无法连接后端

确保后端服务已启动，检查 `frontend/vite.config.js` 中的代理配置。

### 3. 登录后页面空白

检查浏览器控制台是否有错误信息，确保 JWT token 正确保存。

### 4. 端口被占用

修改 `.env` 文件中的 `PORT` 配置（后端）或 `vite.config.js` 中的 `server.port` 配置（前端）。

## 开发建议

### 代码结构

```
expert-system/
├── backend/                 # 后端代码
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── controllers/    # 控制器
│   │   ├── middlewares/    # 中间件
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由
│   │   ├── utils/          # 工具函数
│   │   └── app.js          # 主应用文件
│   ├── init.sql            # 数据库初始化脚本
│   └── package.json
│
├── frontend/                # 前端代码
│   ├── src/
│   │   ├── api/            # API 接口
│   │   ├── assets/         # 静态资源
│   │   ├── components/     # 公共组件
│   │   ├── router/         # 路由配置
│   │   ├── stores/         # 状态管理
│   │   ├── utils/          # 工具函数
│   │   ├── views/          # 页面组件
│   │   ├── App.vue         # 根组件
│   │   └── main.js         # 入口文件
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── docs/                    # 文档
│   └── database-design.md  # 数据库设计文档
│
└── README.md               # 项目说明
```

### 下一步开发

1. **完善页面功能**：当前创建的是页面框架，需要实现具体的业务逻辑
2. **问卷设计器**：实现可视化的问卷设计功能
3. **报告生成器**：完善报告模板和生成逻辑
4. **数据可视化**：添加图表展示统计数据
5. **文件上传**：实现附件上传功能
6. **消息通知**：添加站内消息和邮件通知
7. **权限细化**：完善不同等级用户的权限控制
8. **数据导出**：支持 Excel 导出功能

## 部署到生产环境

### 使用 PM2 部署后端

```bash
# 安装 PM2
npm install -g pm2

# 启动应用
cd D:\expert-system\backend
pm2 start src/app.js --name expert-system-backend

# 查看日志
pm2 logs expert-system-backend

# 重启应用
pm2 restart expert-system-backend
```

### 使用 Nginx 部署前端

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /path/to/expert-system/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 技术支持

如有问题，请查阅以下资源：
- Vue 3 文档: https://cn.vuejs.org/
- Element Plus 文档: https://element-plus.org/zh-CN/
- Express 文档: https://expressjs.com/
- Sequelize 文档: https://sequelize.org/

## 许可证

MIT License
