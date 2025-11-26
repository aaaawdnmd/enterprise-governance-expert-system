const { User, ExpertCompanyMatching, CompanyExpertFeedback } = require('../models');
const bcrypt = require('bcrypt');
const { Op } = require('sequelize');

const userController = {
  // 获取所有用户（工商联）
  getAll: async (req, res) => {
    try {
      const { user_type, level, status } = req.query;
      const where = {};

      if (user_type) where.user_type = user_type;
      if (level) where.level = level;
      if (status) where.status = status;

      const users = await User.findAll({
        where,
        attributes: { exclude: ['password'] },
        order: [['created_at', 'DESC']]
      });

      res.json({ users });
    } catch (error) {
      console.error('获取用户列表错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取单个用户
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id, {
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
  },

  // 更新用户
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { real_name, email, phone, company_name, specialties, level, status } = req.body;

      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({ error: '用户不存在' });
      }

      if (real_name) user.real_name = real_name;
      if (email !== undefined) user.email = email;
      if (phone !== undefined) user.phone = phone;
      if (company_name !== undefined) user.company_name = company_name;
      if (specialties !== undefined) user.specialties = specialties;
      if (level) user.level = level;
      if (status) user.status = status;

      await user.save();

      res.json({
        message: '用户信息更新成功',
        user: {
          id: user.id,
          username: user.username,
          user_type: user.user_type,
          level: user.level,
          real_name: user.real_name,
          email: user.email,
          phone: user.phone,
          company_name: user.company_name,
          specialties: user.specialties,
          status: user.status
        }
      });
    } catch (error) {
      console.error('更新用户错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 修改密码
  changePassword: async (req, res) => {
    try {
      const { id } = req.params;
      const { old_password, new_password } = req.body;

      if (req.user.id !== parseInt(id) && req.user.user_type !== 'federation') {
        return res.status(403).json({ error: '无权限修改此用户密码' });
      }

      if (!new_password || new_password.length < 6) {
        return res.status(400).json({ error: '新密码长度不能少于6位' });
      }

      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({ error: '用户不存在' });
      }

      if (old_password) {
        const isPasswordValid = await bcrypt.compare(old_password, user.password);
        if (!isPasswordValid) {
          return res.status(401).json({ error: '原密码错误' });
        }
      }

      const hashedPassword = await bcrypt.hash(new_password, 10);
      user.password = hashedPassword;
      await user.save();

      res.json({ message: '密码修改成功' });
    } catch (error) {
      console.error('修改密码错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 删除用户（工商联）
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({ error: '用户不存在' });
      }

      await user.destroy();

      res.json({ message: '用户删除成功' });
    } catch (error) {
      console.error('删除用户错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取专家列表（工商联/企业）
  getExperts: async (req, res) => {
    try {
      const { level, specialties } = req.query;
      const where = { user_type: 'expert', status: 'active' };

      if (level) where.level = level;
      if (specialties) {
        where.specialties = { [Op.like]: `%${specialties}%` };
      }

      const experts = await User.findAll({
        where,
        attributes: { exclude: ['password'] },
        order: [['level', 'DESC'], ['created_at', 'DESC']]
      });

      res.json({ experts });
    } catch (error) {
      console.error('获取专家列表错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取企业列表（工商联/专家）
  getCompanies: async (req, res) => {
    try {
      const { level } = req.query;
      const where = { user_type: 'company', status: 'active' };

      if (level) where.level = level;

      const companies = await User.findAll({
        where,
        attributes: { exclude: ['password'] },
        order: [['created_at', 'DESC']]
      });

      res.json({ companies });
    } catch (error) {
      console.error('获取企业列表错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  }
};

module.exports = userController;
