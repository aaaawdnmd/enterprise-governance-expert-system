# 快速启动指南

## 第一步：安装 MySQL 并创建数据库

1. 确保 MySQL 已安装并运行
2. 打开命令行，执行以下命令：

```bash
mysql -u root -p
```

3. 在 MySQL 中执行：

```sql
source D:\expert-system\backend\init.sql
```

或者将 `D:\expert-system\backend\init.sql` 文件内容复制粘贴到 MySQL 客户端执行。

## 第二步：配置后端

1. 打开命令行，进入后端目录：

```bash
cd D:\expert-system\backend
```

2. 安装依赖：

```bash
npm install
```

3. 创建 `.env` 配置文件：

复制 `.env.example` 文件为 `.env`，然后编辑 `.env` 文件，修改以下配置：

```
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=expert_system
DB_USER=root
DB_PASSWORD=你的MySQL密码

JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173
```

4. 启动后端服务：

```bash
npm run dev
```

看到 "数据库连接成功" 和 "服务器运行在 http://localhost:3000" 表示启动成功。

## 第三步：启动前端

1. 打开新的命令行窗口，进入前端目录：

```bash
cd D:\expert-system\frontend
```

2. 安装依赖：

```bash
npm install
```

3. 启动前端服务：

```bash
npm run dev
```

浏览器会自动打开 http://localhost:5173

## 第四步：登录测试

使用以下测试账号登录：

### 工商联用户
- 用户名：`federation_admin`
- 密码：`admin123`

### 企业用户
- 用户名：`company_001`
- 密码：`company123`

### 专家用户
- 用户名：`expert_001`
- 密码：`expert123`

## 常见问题

### 1. npm install 失败

尝试切换到国内镜像源：

```bash
npm config set registry https://registry.npmmirror.com
```

### 2. 后端启动失败

- 检查 MySQL 是否正在运行
- 检查 `.env` 文件配置是否正确
- 检查数据库是否已创建

### 3. 前端无法连接后端

- 确保后端服务已启动（http://localhost:3000）
- 检查浏览器控制台是否有跨域错误

### 4. 登录失败

- 确保数据库已执行 init.sql 脚本
- 确保使用正确的测试账号

## 下一步

项目已成功运行！接下来你可以：

1. 以工商联身份登录，创建问卷
2. 管理专家和企业信息
3. 设置企业-专家匹配关系
4. 以企业身份登录，填报问卷
5. 以专家身份登录，查看匹配企业
6. 生成各类报告

祝使用愉快！
