const User = require('./User');
const Questionnaire = require('./Questionnaire');
const Question = require('./Question');
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// 企业填报记录
const CompanyResponse = sequelize.define('CompanyResponse', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  questionnaire_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  question_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  question_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  question_type: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  answer: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'company_responses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// 专家企业匹配
const ExpertCompanyMatching = sequelize.define('ExpertCompanyMatching', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  expert_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  match_score: {
    type: DataTypes.DECIMAL(5, 2)
  },
  status: {
    type: DataTypes.ENUM('matched', 'replaced', 'active'),
    defaultValue: 'matched'
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'expert_company_matching',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// 工商联评价
const FederationEvaluation = sequelize.define('FederationEvaluation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  questionnaire_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  question_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  score: {
    type: DataTypes.DECIMAL(5, 2)
  },
  comment: {
    type: DataTypes.TEXT
  },
  evaluator_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'federation_evaluations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// 企业评级
const CompanyRating = sequelize.define('CompanyRating', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  questionnaire_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  total_score: {
    type: DataTypes.DECIMAL(8, 2)
  },
  rating: {
    type: DataTypes.ENUM('junior', 'intermediate', 'senior')
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  rater_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'company_ratings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// 专家评价
const ExpertEvaluation = sequelize.define('ExpertEvaluation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  expert_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  questionnaire_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  question_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  score: {
    type: DataTypes.DECIMAL(5, 2)
  },
  comment: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'expert_evaluations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// 企业对专家反馈
const CompanyExpertFeedback = sequelize.define('CompanyExpertFeedback', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  expert_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  rating: {
    type: DataTypes.INTEGER,
    validate: {
      min: 1,
      max: 5
    }
  },
  feedback: {
    type: DataTypes.TEXT
  },
  is_matched: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'company_expert_feedback',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// 专家评级
const ExpertRating = sequelize.define('ExpertRating', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  expert_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  total_score: {
    type: DataTypes.DECIMAL(8, 2)
  },
  rating: {
    type: DataTypes.ENUM('junior', 'intermediate', 'senior')
  },
  work_quality: {
    type: DataTypes.DECIMAL(5, 2)
  },
  company_satisfaction: {
    type: DataTypes.DECIMAL(5, 2)
  },
  rater_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'expert_ratings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// 报告
const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  report_type: {
    type: DataTypes.ENUM('self_evaluation', 'federation_evaluation', 'annual_governance'),
    allowNull: false
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  questionnaire_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT('long')
  },
  generated_by: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'reports',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// 走访记录
const VisitRecord = sequelize.define('VisitRecord', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  expert_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  company_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  visit_date: {
    type: DataTypes.DATEONLY
  },
  content: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'visit_records',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

// 定义关联关系
User.hasMany(Questionnaire, { foreignKey: 'created_by' });
Questionnaire.belongsTo(User, { foreignKey: 'created_by' });

Questionnaire.hasMany(Question, { foreignKey: 'questionnaire_id' });
Question.belongsTo(Questionnaire, { foreignKey: 'questionnaire_id' });

module.exports = {
  User,
  Questionnaire,
  Question,
  CompanyResponse,
  ExpertCompanyMatching,
  FederationEvaluation,
  CompanyRating,
  ExpertEvaluation,
  CompanyExpertFeedback,
  ExpertRating,
  Report,
  VisitRecord
};
