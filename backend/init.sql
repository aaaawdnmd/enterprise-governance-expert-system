-- 创建数据库
CREATE DATABASE IF NOT EXISTS expert_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE expert_system;

-- 1. 用户表
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    user_type ENUM('federation', 'company', 'expert') NOT NULL,
    level ENUM('junior', 'intermediate', 'senior') DEFAULT 'junior',
    real_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    company_name VARCHAR(200),
    specialties TEXT,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_type (user_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. 问卷表
CREATE TABLE questionnaires (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    year INT NOT NULL,
    created_by INT NOT NULL,
    status ENUM('draft', 'published', 'closed') DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_year (year),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. 问题表
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    questionnaire_id INT NOT NULL,
    question_text TEXT NOT NULL,
    question_type ENUM('single_choice', 'multiple_choice', 'text', 'score') NOT NULL,
    options JSON,
    sort_order INT DEFAULT 0,
    max_score DECIMAL(5,2) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id) ON DELETE CASCADE,
    INDEX idx_questionnaire (questionnaire_id),
    INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. 企业填报记录表
CREATE TABLE company_responses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    questionnaire_id INT NOT NULL,
    company_id INT NOT NULL,
    question_id INT NOT NULL,
    answer TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id) ON DELETE CASCADE,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_company_questionnaire (company_id, questionnaire_id),
    INDEX idx_question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. 工商联评价表
CREATE TABLE federation_evaluations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    questionnaire_id INT NOT NULL,
    question_id INT NOT NULL,
    score DECIMAL(5,2),
    comment TEXT,
    evaluator_id INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_company_questionnaire (company_id, questionnaire_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. 企业评级表
CREATE TABLE company_ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    questionnaire_id INT NOT NULL,
    total_score DECIMAL(8,2),
    rating ENUM('junior', 'intermediate', 'senior'),
    year INT NOT NULL,
    rater_id INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id) ON DELETE CASCADE,
    FOREIGN KEY (rater_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_company_year (company_id, year),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. 专家企业匹配表
CREATE TABLE expert_company_matching (
    id INT AUTO_INCREMENT PRIMARY KEY,
    expert_id INT NOT NULL,
    company_id INT NOT NULL,
    match_score DECIMAL(5,2),
    status ENUM('matched', 'replaced', 'active') DEFAULT 'matched',
    created_by INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_expert (expert_id),
    INDEX idx_company (company_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. 专家评价表
CREATE TABLE expert_evaluations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    expert_id INT NOT NULL,
    company_id INT NOT NULL,
    questionnaire_id INT NOT NULL,
    question_id INT NOT NULL,
    score DECIMAL(5,2),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_expert_company (expert_id, company_id),
    INDEX idx_questionnaire (questionnaire_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. 企业对专家反馈表
CREATE TABLE company_expert_feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    expert_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    is_matched BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_company (company_id),
    INDEX idx_expert (expert_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. 专家评级表
CREATE TABLE expert_ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    expert_id INT NOT NULL,
    year INT NOT NULL,
    total_score DECIMAL(8,2),
    rating ENUM('junior', 'intermediate', 'senior'),
    work_quality DECIMAL(5,2),
    company_satisfaction DECIMAL(5,2),
    rater_id INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (rater_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_expert_year (expert_id, year),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. 报告表
CREATE TABLE reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    report_type ENUM('self_evaluation', 'federation_evaluation', 'annual_governance') NOT NULL,
    company_id INT NOT NULL,
    questionnaire_id INT NOT NULL,
    year INT NOT NULL,
    content LONGTEXT,
    generated_by INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_company_year (company_id, year),
    INDEX idx_report_type (report_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. 走访记录表
CREATE TABLE visit_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    expert_id INT NOT NULL,
    company_id INT NOT NULL,
    visit_date DATE,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (company_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_expert_company (expert_id, company_id),
    INDEX idx_visit_date (visit_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 插入初始测试数据

-- 插入工商联用户（密码: admin123）
INSERT INTO users (username, password, user_type, level, real_name, email, phone) VALUES
('federation_admin', '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK', 'federation', 'senior', '工商联管理员', 'admin@federation.com', '13800000001');

-- 插入企业用户（密码: company123）
INSERT INTO users (username, password, user_type, level, real_name, email, phone, company_name) VALUES
('company_001', '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK', 'company', 'junior', '张三', 'zhangsan@company.com', '13800000101', '科技有限公司'),
('company_002', '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK', 'company', 'intermediate', '李四', 'lisi@company.com', '13800000102', '制造有限公司');

-- 插入专家用户（密码: expert123）
INSERT INTO users (username, password, user_type, level, real_name, email, phone, specialties) VALUES
('expert_001', '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK', 'expert', 'senior', '王教授', 'wangprof@expert.com', '13800000201', '企业管理,战略规划'),
('expert_002', '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK', 'expert', 'intermediate', '刘专家', 'liuexpert@expert.com', '13800000202', '财务管理,风险控制'),
('expert_003', '$2b$10$rKjVHQWYg8pZ5NzH.QJTdewqE6Z7O9JbYJvJCfW/nOIwYvX3fWvqK', 'expert', 'senior', '陈顾问', 'chenconsult@expert.com', '13800000203', '人力资源,组织发展');
