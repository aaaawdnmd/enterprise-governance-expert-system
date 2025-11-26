-- 为 company_responses 表添加 question_text 和 question_type 字段
USE expert_system;

ALTER TABLE company_responses
ADD COLUMN question_text TEXT AFTER question_id,
ADD COLUMN question_type VARCHAR(50) AFTER question_text;
