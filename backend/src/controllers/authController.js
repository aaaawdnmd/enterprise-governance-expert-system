const bcrypt = require('bcrypt');
const { User } = require('../models');
const { generateToken } = require('../utils/jwt');

const authController = {
  // 用户登录
  login: async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: '用户名和密码不能为空' });
      }

      const user = await User.findOne({ where: { username, status: 'active' } });

      if (!user) {
        return res.status(401).json({ error: '用户名或密码错误' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({ error: '用户名或密码错误' });
      }

      const token = generateToken(user);

      res.json({
        message: '登录成功',
        token,
        user: {
          id: user.id,
          username: user.username,
          user_type: user.user_type,
          level: user.level,
          real_name: user.real_name,
          email: user.email,
          phone: user.phone,
          company_name: user.company_name,
          specialties: user.specialties
        }
      });
    } catch (error) {
      console.error('登录错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 用户注册（工商联创建用户）
  register: async (req, res) => {
    try {
      const { username, password, user_type, level, real_name, email, phone, company_name, specialties } = req.body;

      if (!username || !password || !user_type || !real_name) {
        return res.status(400).json({ error: '必填字段不能为空' });
      }

      const existingUser = await User.findOne({ where: { username } });
      if (existingUser) {
        return res.status(400).json({ error: '用户名已存在' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await User.create({
        username,
        password: hashedPassword,
        user_type,
        level: level || 'junior',
        real_name,
        email,
        phone,
        company_name,
        specialties,
        status: 'active'
      });

      res.status(201).json({
        message: '用户创建成功',
        user: {
          id: newUser.id,
          username: newUser.username,
          user_type: newUser.user_type,
          level: newUser.level,
          real_name: newUser.real_name
        }
      });
    } catch (error) {
      console.error('注册错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取当前用户信息
  getCurrentUser: async (req, res) => {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password'] }
      });

      if (!user) {
        return res.status(404).json({ error: '用户不存在' });
      }

      res.json({ user });
    } catch (error) {
      console.error('获取用户信息错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  }
};

module.exports = authController;
