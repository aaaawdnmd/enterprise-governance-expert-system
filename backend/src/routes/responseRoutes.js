const express = require('express');
const router = express.Router();
const responseController = require('../controllers/responseController');
const { authenticateToken, authorizeUserType } = require('../middlewares/auth');

// 所有路由都需要认证
router.use(authenticateToken);

// 企业提交问卷答案
router.post('/submit', authorizeUserType('company'), responseController.submit);

// 检查企业是否已填报
router.get('/check/:questionnaire_id', authorizeUserType('company'), responseController.checkSubmitted);

// 获取我的答卷
router.get('/my/:questionnaire_id', authorizeUserType('company'), responseController.getMyResponses);

// 获取企业的填报记录
router.get('/company/:company_id?', responseController.getByCompany);

// 获取问卷的所有企业填报（工商联/专家）
router.get('/questionnaire/:questionnaire_id', authorizeUserType('federation', 'expert'), responseController.getByQuestionnaire);

module.exports = router;
