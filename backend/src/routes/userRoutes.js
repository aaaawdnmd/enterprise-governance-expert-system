const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, authorizeUserType } = require('../middlewares/auth');

// 所有路由都需要认证
router.use(authenticateToken);

// 获取用户列表（工商联）
router.get('/', authorizeUserType('federation'), userController.getAll);

// 获取专家列表
router.get('/experts', userController.getExperts);

// 获取企业列表
router.get('/companies', userController.getCompanies);

// 获取单个用户
router.get('/:id', userController.getById);

// 更新用户
router.put('/:id', userController.update);

// 修改密码
router.put('/:id/password', userController.changePassword);

// 删除用户（工商联）
router.delete('/:id', authorizeUserType('federation'), userController.delete);

module.exports = router;
