const { verifyToken } = require('../utils/jwt');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: '未提供认证令牌' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ error: '无效或过期的令牌' });
  }

  req.user = decoded;
  next();
};

const authorizeUserType = (...allowedTypes) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: '未认证' });
    }

    if (!allowedTypes.includes(req.user.user_type)) {
      return res.status(403).json({ error: '权限不足' });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeUserType
};
