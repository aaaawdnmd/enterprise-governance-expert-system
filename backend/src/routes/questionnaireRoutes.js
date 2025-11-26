const express = require('express');
const router = express.Router();
const questionnaireController = require('../controllers/questionnaireController');
const { authenticateToken, authorizeUserType } = require('../middlewares/auth');

// 所有路由都需要认证
router.use(authenticateToken);

// 获取所有问卷
router.get('/', questionnaireController.getAll);

// 获取问卷详情
router.get('/:id', questionnaireController.getById);

// 创建问卷（工商联）
router.post('/', authorizeUserType('federation'), questionnaireController.create);

// 发布问卷（工商联）
router.put('/:id/publish', authorizeUserType('federation'), questionnaireController.publish);

// 更新问卷（工商联）
router.put('/:id', authorizeUserType('federation'), questionnaireController.update);

// 删除问卷（工商联）
router.delete('/:id', authorizeUserType('federation'), questionnaireController.delete);

module.exports = router;
