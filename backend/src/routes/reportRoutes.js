const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken, authorizeUserType } = require('../middlewares/auth');

// 所有路由都需要认证
router.use(authenticateToken);

// 生成企业自评报告
router.post('/self-evaluation', authorizeUserType('company'), reportController.generateSelfEvaluation);

// 生成工商联评价报告
router.post('/federation-evaluation', authorizeUserType('federation'), reportController.generateFederationEvaluation);

// 生成年度治理报告
router.post('/annual-governance', authorizeUserType('federation'), reportController.generateAnnualGovernance);

// 获取报告列表
router.get('/', reportController.getAll);

// 获取报告详情
router.get('/:id', reportController.getById);

module.exports = router;
