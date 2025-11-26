# 数据库设计文档

## 数据库名称
expert_system

## 数据表设计

### 1. users - 用户表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 用户ID | 主键，自增 |
| username | VARCHAR(50) | 用户名 | 唯一，非空 |
| password | VARCHAR(255) | 密码（加密） | 非空 |
| user_type | ENUM | 用户类型 | 'federation', 'company', 'expert' |
| level | ENUM | 用户等级 | 'junior', 'intermediate', 'senior' |
| real_name | VARCHAR(100) | 真实姓名 | 非空 |
| email | VARCHAR(100) | 邮箱 | |
| phone | VARCHAR(20) | 电话 | |
| company_name | VARCHAR(200) | 公司名称（企业用户） | |
| specialties | TEXT | 专家特长（专家用户） | |
| status | ENUM | 状态 | 'active', 'inactive', 默认'active' |
| created_at | DATETIME | 创建时间 | |
| updated_at | DATETIME | 更新时间 | |

### 2. questionnaires - 问卷表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 问卷ID | 主键，自增 |
| title | VARCHAR(200) | 问卷标题 | 非空 |
| description | TEXT | 问卷描述 | |
| year | INT | 年份 | 非空 |
| created_by | INT | 创建者ID（工商联用户） | 外键 users.id |
| status | ENUM | 状态 | 'draft', 'published', 'closed' |
| created_at | DATETIME | 创建时间 | |
| updated_at | DATETIME | 更新时间 | |

### 3. questions - 问题表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 问题ID | 主键，自增 |
| questionnaire_id | INT | 所属问卷ID | 外键 questionnaires.id |
| question_text | TEXT | 问题内容 | 非空 |
| question_type | ENUM | 问题类型 | 'single_choice', 'multiple_choice', 'text', 'score' |
| options | JSON | 选项（JSON格式） | |
| sort_order | INT | 排序 | |
| max_score | DECIMAL(5,2) | 最高分数 | |
| created_at | DATETIME | 创建时间 | |

### 4. company_responses - 企业填报记录表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 记录ID | 主键，自增 |
| questionnaire_id | INT | 问卷ID | 外键 questionnaires.id |
| company_id | INT | 企业用户ID | 外键 users.id |
| question_id | INT | 问题ID | 外键 questions.id |
| answer | TEXT | 答案 | |
| created_at | DATETIME | 填报时间 | |
| updated_at | DATETIME | 更新时间 | |

### 5. federation_evaluations - 工商联评价表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 评价ID | 主键，自增 |
| company_id | INT | 企业用户ID | 外键 users.id |
| questionnaire_id | INT | 问卷ID | 外键 questionnaires.id |
| question_id | INT | 问题ID | 外键 questions.id |
| score | DECIMAL(5,2) | 得分 | |
| comment | TEXT | 评价意见 | |
| evaluator_id | INT | 评价人ID | 外键 users.id |
| created_at | DATETIME | 评价时间 | |

### 6. company_ratings - 企业评级表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 评级ID | 主键，自增 |
| company_id | INT | 企业用户ID | 外键 users.id |
| questionnaire_id | INT | 问卷ID | 外键 questionnaires.id |
| total_score | DECIMAL(8,2) | 总分 | |
| rating | ENUM | 评级 | 'junior', 'intermediate', 'senior' |
| year | INT | 年份 | |
| rater_id | INT | 评级人ID | 外键 users.id |
| created_at | DATETIME | 评级时间 | |

### 7. expert_company_matching - 专家企业匹配表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 匹配ID | 主键，自增 |
| expert_id | INT | 专家ID | 外键 users.id |
| company_id | INT | 企业ID | 外键 users.id |
| match_score | DECIMAL(5,2) | 匹配度分数 | |
| status | ENUM | 状态 | 'matched', 'replaced', 'active' |
| created_by | INT | 创建者ID | 外键 users.id |
| created_at | DATETIME | 匹配时间 | |
| updated_at | DATETIME | 更新时间 | |

### 8. expert_evaluations - 专家评价表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 评价ID | 主键，自增 |
| expert_id | INT | 专家ID | 外键 users.id |
| company_id | INT | 企业ID | 外键 users.id |
| questionnaire_id | INT | 问卷ID | 外键 questionnaires.id |
| question_id | INT | 问题ID | 外键 questions.id |
| score | DECIMAL(5,2) | 得分 | |
| comment | TEXT | 评价意见 | |
| created_at | DATETIME | 评价时间 | |

### 9. company_expert_feedback - 企业对专家反馈表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 反馈ID | 主键，自增 |
| company_id | INT | 企业ID | 外键 users.id |
| expert_id | INT | 专家ID | 外键 users.id |
| rating | INT | 评分（1-5） | |
| feedback | TEXT | 反馈意见 | |
| is_matched | BOOLEAN | 是否匹配 | 默认true |
| created_at | DATETIME | 反馈时间 | |

### 10. expert_ratings - 专家评级表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 评级ID | 主键，自增 |
| expert_id | INT | 专家ID | 外键 users.id |
| year | INT | 年份 | |
| total_score | DECIMAL(8,2) | 总分 | |
| rating | ENUM | 评级 | 'junior', 'intermediate', 'senior' |
| work_quality | DECIMAL(5,2) | 工作质量分数 | |
| company_satisfaction | DECIMAL(5,2) | 企业满意度 | |
| rater_id | INT | 评级人ID（工商联） | 外键 users.id |
| created_at | DATETIME | 评级时间 | |

### 11. reports - 报告表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 报告ID | 主键，自增 |
| report_type | ENUM | 报告类型 | 'self_evaluation', 'federation_evaluation', 'annual_governance' |
| company_id | INT | 企业ID | 外键 users.id |
| questionnaire_id | INT | 问卷ID | 外键 questionnaires.id |
| year | INT | 年份 | |
| content | LONGTEXT | 报告内容（JSON格式） | |
| generated_by | INT | 生成者ID | 外键 users.id |
| created_at | DATETIME | 生成时间 | |

### 12. visit_records - 走访记录表
| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| id | INT | 记录ID | 主键，自增 |
| expert_id | INT | 专家ID | 外键 users.id |
| company_id | INT | 企业ID | 外键 users.id |
| visit_date | DATE | 走访日期 | |
| content | TEXT | 走访内容 | |
| created_at | DATETIME | 创建时间 | |
