const express = require('express');
const router = express.Router();
const matchingController = require('../controllers/matchingController');
const { authenticateToken, authorizeUserType } = require('../middlewares/auth');

// 所有路由都需要认证
router.use(authenticateToken);

// 创建匹配（工商联）
router.post('/', authorizeUserType('federation'), matchingController.create);

// 批量创建匹配（工商联）
router.post('/batch', authorizeUserType('federation'), matchingController.batchCreate);

// 获取企业的匹配专家
router.get('/company/:company_id', matchingController.getExpertsByCompany);

// 获取专家的匹配企业
router.get('/expert/:expert_id', matchingController.getCompaniesByExpert);

// 更换专家
router.post('/replace', authorizeUserType('company', 'federation'), matchingController.replaceExpert);

// 删除匹配（工商联）
router.delete('/:id', authorizeUserType('federation'), matchingController.delete);

module.exports = router;
