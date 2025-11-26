const { CompanyResponse, Questionnaire, Question, User } = require('../models');

const responseController = {
  // 企业提交问卷答案
  submit: async (req, res) => {
    try {
      const { questionnaire_id, responses: answers } = req.body;

      if (!questionnaire_id || !answers || answers.length === 0) {
        return res.status(400).json({ error: '问卷ID和答案不能为空' });
      }

      const questionnaire = await Questionnaire.findOne({
        where: { id: questionnaire_id, status: 'published' }
      });

      if (!questionnaire) {
        return res.status(404).json({ error: '问卷不存在或未发布' });
      }

      // 删除旧答案
      await CompanyResponse.destroy({
        where: {
          questionnaire_id,
          company_id: req.user.id
        }
      });

      // 保存新答案
      const responses = answers.map(answer => ({
        questionnaire_id,
        company_id: req.user.id,
        question_id: answer.question_id,
        answer: typeof answer.answer === 'object' ? JSON.stringify(answer.answer) : String(answer.answer),
        question_text: answer.question_text,
        question_type: answer.question_type
      }));

      await CompanyResponse.bulkCreate(responses);

      res.status(201).json({
        message: '问卷提交成功'
      });
    } catch (error) {
      console.error('提交问卷错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取企业的问卷填报记录
  getByCompany: async (req, res) => {
    try {
      const { company_id, questionnaire_id } = req.params;

      const where = {
        company_id: company_id || req.user.id
      };

      if (questionnaire_id) {
        where.questionnaire_id = questionnaire_id;
      }

      const responses = await CompanyResponse.findAll({
        where,
        include: [
          {
            model: Question,
            attributes: ['id', 'question_text', 'question_type', 'max_score']
          },
          {
            model: Questionnaire,
            attributes: ['id', 'title', 'year']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({ responses });
    } catch (error) {
      console.error('获取填报记录错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取某个问卷的所有企业填报
  getByQuestionnaire: async (req, res) => {
    try {
      const { questionnaire_id } = req.params;

      const responses = await CompanyResponse.findAll({
        where: { questionnaire_id },
        include: [
          {
            model: User,
            attributes: ['id', 'real_name', 'company_name']
          },
          {
            model: Question,
            attributes: ['id', 'question_text', 'question_type']
          }
        ],
        order: [['company_id', 'ASC'], ['question_id', 'ASC']]
      });

      // 按企业分组
      const groupedByCompany = responses.reduce((acc, response) => {
        const companyId = response.company_id;
        if (!acc[companyId]) {
          acc[companyId] = {
            company: response.User,
            responses: []
          };
        }
        acc[companyId].responses.push(response);
        return acc;
      }, {});

      res.json({
        questionnaire_id,
        companies: Object.values(groupedByCompany)
      });
    } catch (error) {
      console.error('获取问卷填报错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 检查企业是否已填报
  checkSubmitted: async (req, res) => {
    try {
      const { questionnaire_id } = req.params;

      const count = await CompanyResponse.count({
        where: {
          questionnaire_id,
          company_id: req.user.id
        }
      });

      res.json({
        submitted: count > 0,
        count
      });
    } catch (error) {
      console.error('检查填报状态错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取我的答卷
  getMyResponses: async (req, res) => {
    try {
      const { questionnaire_id } = req.params;

      const responses = await CompanyResponse.findAll({
        where: {
          questionnaire_id,
          company_id: req.user.id
        },
        order: [['question_id', 'ASC']]
      });

      if (responses.length === 0) {
        return res.status(404).json({ error: '未找到答卷记录' });
      }

      // 解析JSON答案
      const parsedResponses = responses.map(r => {
        let answer = r.answer;
        try {
          // 尝试解析JSON（多选题的答案）
          answer = JSON.parse(r.answer);
        } catch (e) {
          // 不是JSON，保持原样
          answer = r.answer;
        }

        return {
          question_id: r.question_id,
          question_text: r.question_text,
          question_type: r.question_type,
          answer: answer
        };
      });

      res.json({
        response: {
          questionnaire_id,
          company_id: req.user.id,
          responses: parsedResponses,
          submitted_at: responses[0].created_at
        }
      });
    } catch (error) {
      console.error('获取答卷错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  }
};

// 添加模型关联
CompanyResponse.belongsTo(Question, { foreignKey: 'question_id' });
CompanyResponse.belongsTo(Questionnaire, { foreignKey: 'questionnaire_id' });
CompanyResponse.belongsTo(User, { foreignKey: 'company_id' });

module.exports = responseController;
