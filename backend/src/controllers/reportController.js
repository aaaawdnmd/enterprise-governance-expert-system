const { Report, CompanyResponse, FederationEvaluation, User, Questionnaire, Question } = require('../models');

const reportController = {
  // 生成企业自评报告
  generateSelfEvaluation: async (req, res) => {
    try {
      const { questionnaire_id } = req.body;
      const company_id = req.user.id;

      const questionnaire = await Questionnaire.findByPk(questionnaire_id);
      if (!questionnaire) {
        return res.status(404).json({ error: '问卷不存在' });
      }

      // 获取企业填报数据
      const responses = await CompanyResponse.findAll({
        where: { questionnaire_id, company_id },
        include: [{ model: Question }]
      });

      if (responses.length === 0) {
        return res.status(400).json({ error: '企业尚未填报该问卷' });
      }

      // 生成报告内容
      const reportContent = {
        questionnaire: {
          id: questionnaire.id,
          title: questionnaire.title,
          year: questionnaire.year
        },
        company_id,
        responses: responses.map(r => ({
          question_id: r.question_id,
          question_text: r.Question.question_text,
          answer: r.answer,
          question_type: r.Question.question_type
        })),
        generated_at: new Date()
      };

      const report = await Report.create({
        report_type: 'self_evaluation',
        company_id,
        questionnaire_id,
        year: questionnaire.year,
        content: JSON.stringify(reportContent),
        generated_by: company_id
      });

      res.status(201).json({
        message: '自评报告生成成功',
        report: {
          id: report.id,
          report_type: report.report_type,
          content: reportContent
        }
      });
    } catch (error) {
      console.error('生成自评报告错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 生成工商联评价报告
  generateFederationEvaluation: async (req, res) => {
    try {
      const { company_id, questionnaire_id } = req.body;

      const questionnaire = await Questionnaire.findByPk(questionnaire_id);
      if (!questionnaire) {
        return res.status(404).json({ error: '问卷不存在' });
      }

      const company = await User.findOne({ where: { id: company_id, user_type: 'company' } });
      if (!company) {
        return res.status(404).json({ error: '企业不存在' });
      }

      // 获取工商联评价数据
      const evaluations = await FederationEvaluation.findAll({
        where: { company_id, questionnaire_id },
        include: [{ model: Question }]
      });

      if (evaluations.length === 0) {
        return res.status(400).json({ error: '尚未对该企业进行评价' });
      }

      // 计算总分
      const totalScore = evaluations.reduce((sum, e) => sum + parseFloat(e.score || 0), 0);

      // 获取企业填报数据
      const responses = await CompanyResponse.findAll({
        where: { company_id, questionnaire_id },
        include: [{ model: Question }]
      });

      const reportContent = {
        questionnaire: {
          id: questionnaire.id,
          title: questionnaire.title,
          year: questionnaire.year
        },
        company: {
          id: company.id,
          name: company.company_name,
          real_name: company.real_name
        },
        total_score: totalScore,
        evaluations: evaluations.map(e => ({
          question_id: e.question_id,
          question_text: e.Question.question_text,
          score: e.score,
          comment: e.comment
        })),
        company_responses: responses.map(r => ({
          question_id: r.question_id,
          question_text: r.Question.question_text,
          answer: r.answer
        })),
        generated_at: new Date()
      };

      const report = await Report.create({
        report_type: 'federation_evaluation',
        company_id,
        questionnaire_id,
        year: questionnaire.year,
        content: JSON.stringify(reportContent),
        generated_by: req.user.id
      });

      res.status(201).json({
        message: '评价报告生成成功',
        report: {
          id: report.id,
          report_type: report.report_type,
          content: reportContent
        }
      });
    } catch (error) {
      console.error('生成评价报告错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 生成年度治理报告
  generateAnnualGovernance: async (req, res) => {
    try {
      const { year } = req.body;

      if (!year) {
        return res.status(400).json({ error: '年份不能为空' });
      }

      // 获取该年度所有问卷
      const questionnaires = await Questionnaire.findAll({
        where: { year, status: 'published' }
      });

      if (questionnaires.length === 0) {
        return res.status(404).json({ error: '该年度没有已发布的问卷' });
      }

      // 统计各企业评级分布
      const companies = await User.findAll({
        where: { user_type: 'company', status: 'active' }
      });

      const reportContent = {
        year,
        questionnaires: questionnaires.map(q => ({
          id: q.id,
          title: q.title
        })),
        total_companies: companies.length,
        summary: `${year}年度企业治理报告`,
        generated_at: new Date()
      };

      const report = await Report.create({
        report_type: 'annual_governance',
        company_id: 0,
        questionnaire_id: questionnaires[0].id,
        year,
        content: JSON.stringify(reportContent),
        generated_by: req.user.id
      });

      res.status(201).json({
        message: '年度治理报告生成成功',
        report: {
          id: report.id,
          report_type: report.report_type,
          content: reportContent
        }
      });
    } catch (error) {
      console.error('生成年度报告错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取报告列表
  getAll: async (req, res) => {
    try {
      const { report_type, year, company_id } = req.query;
      const where = {};

      if (report_type) where.report_type = report_type;
      if (year) where.year = year;
      if (company_id) where.company_id = company_id;

      const reports = await Report.findAll({
        where,
        include: [
          {
            model: User,
            as: 'Company',
            attributes: ['id', 'real_name', 'company_name']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({ reports });
    } catch (error) {
      console.error('获取报告列表错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  },

  // 获取报告详情
  getById: async (req, res) => {
    try {
      const { id } = req.params;

      const report = await Report.findByPk(id);

      if (!report) {
        return res.status(404).json({ error: '报告不存在' });
      }

      res.json({
        report: {
          id: report.id,
          report_type: report.report_type,
          year: report.year,
          content: JSON.parse(report.content),
          created_at: report.created_at
        }
      });
    } catch (error) {
      console.error('获取报告详情错误:', error);
      res.status(500).json({ error: '服务器错误' });
    }
  }
};

// 添加模型关联
Report.belongsTo(User, { as: 'Company', foreignKey: 'company_id' });
FederationEvaluation.belongsTo(Question, { foreignKey: 'question_id' });

module.exports = reportController;
