# 问卷填报功能 - 实现说明

## ✅ 已完成的工作

### 1. 前端实现

**文件**: `frontend/src/views/company/Questionnaires.vue`

实现了完整的问卷填报功能：
- 查看所有已发布的问卷（卡片式展示）
- 显示问卷提交状态（已提交/未提交）
- 填写问卷（支持4种题型）
  - 单选题：Radio单选按钮
  - 多选题：Checkbox多选框
  - 简答题：文本框
  - 评分题：星级评分
- 提交确认对话框
- 查看已提交的答卷
- 表单验证（所有题目必填）

**API接口文件**: `frontend/src/api/response.js`
- 添加了 `getPublishedQuestionnaires()` - 获取已发布问卷列表
- 添加了 `checkSubmissionStatus()` - 检查提交状态
- 添加了 `getMyResponses()` - 获取我的答卷

### 2. 后端实现

**控制器**: `backend/src/controllers/responseController.js`
- 更新了 `submit()` 方法，支持新的数据格式（responses字段）
- 添加了 `getMyResponses()` 方法，用于查看已提交的答卷
- 支持JSON格式保存多选题答案

**路由**: `backend/src/routes/responseRoutes.js`
- 添加了 `GET /api/responses/my/:questionnaire_id` 路由

**模型**: `backend/src/models/index.js`
- 为 `CompanyResponse` 模型添加了 `question_text` 和 `question_type` 字段

### 3. 数据库更新

**迁移脚本**: `backend/add_response_fields.sql`

需要执行以下SQL来更新数据库：

```sql
USE expert_system;

ALTER TABLE company_responses
ADD COLUMN question_text TEXT AFTER question_id,
ADD COLUMN question_type VARCHAR(50) AFTER question_text;
```

## 🧪 测试步骤

### 步骤1：更新数据库结构

在MySQL中执行迁移脚本：

```bash
# 方法1：使用命令行
cd D:\expert-system\backend
mysql -u root -p < add_response_fields.sql

# 方法2：使用Navicat或其他GUI工具
# 打开 add_response_fields.sql 文件并执行
```

### 步骤2：重启后端服务

```bash
cd D:\expert-system\backend
npm start
```

### 步骤3：测试完整流程

#### 3.1 工商联创建并发布问卷
1. 登录工商联账号（federation_admin / admin123）
2. 进入"问卷管理"页面
3. 点击"创建问卷"
4. 填写问卷信息：
   - 标题：2025年企业治理评价问卷
   - 年份：2025
   - 描述：本问卷用于评估企业治理水平
5. 添加不同类型的问题：
   - 添加1个单选题（如：企业规模？选项：小型、中型、大型）
   - 添加1个多选题（如：主营业务？选项：制造、贸易、服务、科技）
   - 添加1个简答题（如：请描述企业管理制度）
   - 添加1个评分题（如：对治理水平的自评，最高5分）
6. 保存问卷（状态为草稿）
7. 点击"发布"按钮，将问卷状态改为"已发布"

#### 3.2 企业填写问卷
1. 登出工商联账号
2. 登录企业账号（company_001 / company123）
3. 进入"问卷填报"页面
4. 查看问卷列表，应该能看到刚才发布的问卷
5. 点击"填写问卷"按钮
6. 填写所有问题：
   - 单选题：选择一个选项
   - 多选题：选择多个选项
   - 简答题：输入文字
   - 评分题：选择星级
7. 点击"提交问卷"，确认提交
8. 提交成功后，问卷状态变为"已提交"
9. "填写问卷"按钮变为禁用状态
10. 点击"查看提交"按钮，查看已提交的答案

#### 3.3 验证数据
在MySQL中查询数据：

```sql
-- 查看问卷列表
SELECT * FROM questionnaires;

-- 查看问题列表
SELECT * FROM questions;

-- 查看企业提交的答案
SELECT * FROM company_responses ORDER BY created_at DESC;
```

### 预期结果

1. ✅ 企业能看到所有已发布的问卷
2. ✅ 未提交的问卷显示"未提交"标签，按钮为"填写问卷"
3. ✅ 已提交的问卷显示"已提交"标签，按钮为"查看提交"（禁用填写按钮）
4. ✅ 填写问卷时，所有题型正确渲染
5. ✅ 必填项验证正常工作
6. ✅ 提交时有确认对话框
7. ✅ 提交后数据正确保存到数据库
8. ✅ 查看提交能正确显示已提交的答案
9. ✅ 多选题的答案正确保存和显示为数组格式

## 🐛 可能的问题和解决方案

### 问题1：数据库字段不存在
**错误信息**: `Unknown column 'question_text' in 'field list'`

**解决方案**: 确保执行了 `add_response_fields.sql` 迁移脚本

### 问题2：无法获取问卷列表
**错误信息**: `获取问卷列表失败`

**解决方案**:
- 检查问卷是否已发布（status='published'）
- 检查后端日志，确认API调用正常

### 问题3：提交后看不到数据
**可能原因**: JSON格式保存的多选题答案未正确解析

**解决方案**:
- 检查 `getMyResponses` 方法中的JSON.parse逻辑
- 查看数据库中answer字段的值

## 📋 下一步工作

基于问卷填报数据，接下来可以实现：

1. **自评报告生成** - 根据企业提交的答案生成自评报告
2. **专家评价** - 专家查看企业问卷答案并进行评价
3. **工商联评价报告** - 工商联查看所有企业的问卷答案和专家评价
4. **年度治理报告** - 汇总年度数据生成综合报告
5. **数据统计** - 展示问卷提交情况、企业参与度等统计数据

---

**测试完成后，请确认以下功能正常工作，然后我将继续实现剩余功能！**
