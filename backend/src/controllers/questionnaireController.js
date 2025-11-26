const { Questionnaire, Question, User } = require('../models');

const questionnaireController = {
  // 创建问卷（工商联）
  create: async (req, res) => {
    try {
      const { title, description, year, questions } = req.body;

      if (!title || !year) {
        return res.status(400).json({ error: '标题和年份不能为空' });
      }

      const questionnaire = await Questionnaire.create({
        title,
        description,
        year,
        created_by: req.user.id,
        status: 'draft'
      });

      if (questions && questions.length > 0) {
        const questionsData = questions.map((q, index) => ({
          questionnaire_id: questionnaire.id,
          question_text: q.question_text,
          question_type: q.question_type,
          options: q.options,
          sort_order: index + 1,
          max_score: q.max_score || 0
        }));

        await Question.bulkCreate(questionsData);
      }

      res.status(201).json({
        message: '问卷创建成功',
        questionnaire
      });
    } catch (error) {
      console.error('创建问卷错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取所有问卷
  getAll: async (req, res) => {
    try {
      const { year, status } = req.query;
      const where = {};

      if (year) where.year = year;
      if (status) where.status = status;

      const questionnaires = await Questionnaire.findAll({
        where,
        include: [
          {
            model: User,
            attributes: ['id', 'real_name', 'user_type']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({ questionnaires });
    } catch (error) {
      console.error('获取问卷列表错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取问卷详情
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const questionnaire = await Questionnaire.findByPk(id, {
        include: [
          {
            model: Question,
            order: [['sort_order', 'ASC']]
          },
          {
            model: User,
            attributes: ['id', 'real_name', 'user_type']
          }
        ]
      });

      if (!questionnaire) {
        return res.status(404).json({ error: '问卷不存在' });
      }

      res.json({ questionnaire });
    } catch (error) {
      console.error('获取问卷详情错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 发布问卷
  publish: async (req, res) => {
    try {
      const { id } = req.params;

      const questionnaire = await Questionnaire.findByPk(id);

      if (!questionnaire) {
        return res.status(404).json({ error: '问卷不存在' });
      }

      if (questionnaire.created_by !== req.user.id && req.user.user_type !== 'federation') {
        return res.status(403).json({ error: '无权限发布此问卷' });
      }

      questionnaire.status = 'published';
      await questionnaire.save();

      res.json({
        message: '问卷发布成功',
        questionnaire
      });
    } catch (error) {
      console.error('发布问卷错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 更新问卷
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, year, status } = req.body;

      const questionnaire = await Questionnaire.findByPk(id);

      if (!questionnaire) {
        return res.status(404).json({ error: '问卷不存在' });
      }

      if (questionnaire.created_by !== req.user.id && req.user.user_type !== 'federation') {
        return res.status(403).json({ error: '无权限修改此问卷' });
      }

      if (title) questionnaire.title = title;
      if (description !== undefined) questionnaire.description = description;
      if (year) questionnaire.year = year;
      if (status) questionnaire.status = status;

      await questionnaire.save();

      res.json({
        message: '问卷更新成功',
        questionnaire
      });
    } catch (error) {
      console.error('更新问卷错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 删除问卷
  delete: async (req, res) => {
    try {
      const { id } = req.params;

      const questionnaire = await Questionnaire.findByPk(id);

      if (!questionnaire) {
        return res.status(404).json({ error: '问卷不存在' });
      }

      if (questionnaire.created_by !== req.user.id && req.user.user_type !== 'federation') {
        return res.status(403).json({ error: '无权限删除此问卷' });
      }

      await questionnaire.destroy();

      res.json({ message: '问卷删除成功' });
    } catch (error) {
      console.error('删除问卷错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  }
};

module.exports = questionnaireController;
