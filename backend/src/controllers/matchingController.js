const { ExpertCompanyMatching, User, CompanyExpertFeedback } = require('../models');

const matchingController = {
  // 创建专家企业匹配（工商联）
  create: async (req, res) => {
    try {
      const { expert_id, company_id, match_score } = req.body;

      if (!expert_id || !company_id) {
        return res.status(400).json({ error: '专家ID和企业ID不能为空' });
      }

      // 检查专家和企业是否存在
      const expert = await User.findOne({ where: { id: expert_id, user_type: 'expert' } });
      const company = await User.findOne({ where: { id: company_id, user_type: 'company' } });

      if (!expert || !company) {
        return res.status(404).json({ error: '专家或企业不存在' });
      }

      // 检查是否已存在匹配
      const existingMatch = await ExpertCompanyMatching.findOne({
        where: { expert_id, company_id, status: 'active' }
      });

      if (existingMatch) {
        return res.status(400).json({ error: '该专家与企业已存在匹配关系' });
      }

      const matching = await ExpertCompanyMatching.create({
        expert_id,
        company_id,
        match_score: match_score || 0,
        status: 'active',
        created_by: req.user.id
      });

      res.status(201).json({
        message: '匹配创建成功',
        matching
      });
    } catch (error) {
      console.error('创建匹配错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 批量创建匹配
  batchCreate: async (req, res) => {
    try {
      const { company_id, expert_ids } = req.body;

      if (!company_id || !expert_ids || expert_ids.length === 0) {
        return res.status(400).json({ error: '企业ID和专家ID列表不能为空' });
      }

      if (expert_ids.length < 3 || expert_ids.length > 5) {
        return res.status(400).json({ error: '每个企业需要匹配3-5位专家' });
      }

      const company = await User.findOne({ where: { id: company_id, user_type: 'company' } });
      if (!company) {
        return res.status(404).json({ error: '企业不存在' });
      }

      const matchings = [];
      for (const expert_id of expert_ids) {
        const expert = await User.findOne({ where: { id: expert_id, user_type: 'expert' } });
        if (!expert) continue;

        const existingMatch = await ExpertCompanyMatching.findOne({
          where: { expert_id, company_id, status: 'active' }
        });

        if (!existingMatch) {
          const matching = await ExpertCompanyMatching.create({
            expert_id,
            company_id,
            match_score: 0,
            status: 'active',
            created_by: req.user.id
          });
          matchings.push(matching);
        }
      }

      res.status(201).json({
        message: `成功创建${matchings.length}个匹配`,
        matchings
      });
    } catch (error) {
      console.error('批量创建匹配错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取企业的匹配专家
  getExpertsByCompany: async (req, res) => {
    try {
      const { company_id } = req.params;

      const matchings = await ExpertCompanyMatching.findAll({
        where: { company_id, status: 'active' },
        include: [
          {
            model: User,
            as: 'Expert',
            attributes: { exclude: ['password'] },
            where: { user_type: 'expert' }
          }
        ]
      });

      res.json({ matchings });
    } catch (error) {
      console.error('获取企业匹配专家错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取专家的匹配企业
  getCompaniesByExpert: async (req, res) => {
    try {
      const { expert_id } = req.params;

      const matchings = await ExpertCompanyMatching.findAll({
        where: { expert_id, status: 'active' },
        include: [
          {
            model: User,
            as: 'Company',
            attributes: { exclude: ['password'] },
            where: { user_type: 'company' }
          }
        ]
      });

      res.json({ matchings });
    } catch (error) {
      console.error('获取专家匹配企业错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 更换专家（企业）
  replaceExpert: async (req, res) => {
    try {
      const { matching_id, new_expert_id } = req.body;

      if (!matching_id || !new_expert_id) {
        return res.status(400).json({ error: '匹配ID和新专家ID不能为空' });
      }

      const matching = await ExpertCompanyMatching.findByPk(matching_id);

      if (!matching) {
        return res.status(404).json({ error: '匹配关系不存在' });
      }

      // 验证新专家
      const newExpert = await User.findOne({ where: { id: new_expert_id, user_type: 'expert' } });
      if (!newExpert) {
        return res.status(404).json({ error: '新专家不存在' });
      }

      // 将旧匹配标记为已替换
      matching.status = 'replaced';
      await matching.save();

      // 创建新匹配
      const newMatching = await ExpertCompanyMatching.create({
        expert_id: new_expert_id,
        company_id: matching.company_id,
        match_score: 0,
        status: 'active',
        created_by: req.user.id
      });

      res.json({
        message: '专家更换成功',
        new_matching: newMatching
      });
    } catch (error) {
      console.error('更换专家错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 删除匹配
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      const matching = await ExpertCompanyMatching.findByPk(id);

      if (!matching) {
        return res.status(404).json({ error: '匹配关系不存在' });
      }

      await matching.destroy();

      res.json({ message: '匹配关系删除成功' });
    } catch (error) {
      console.error('删除匹配错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  }
};

// 为模型添加关联
ExpertCompanyMatching.belongsTo(User, { as: 'Expert', foreignKey: 'expert_id' });
ExpertCompanyMatching.belongsTo(User, { as: 'Company', foreignKey: 'company_id' });

module.exports = matchingController;
