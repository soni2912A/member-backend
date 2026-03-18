const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


const EmailTemplate = sequelize.define('EmailTemplate', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false   
  },
  subject: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  body: {
    type: DataTypes.TEXT,
    allowNull: false   
  },
  type: {
    type: DataTypes.ENUM('promotional', 'followup', 'welcome', 'reminder', 'custom'),
    defaultValue: 'custom'
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false   
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'email_templates',
  timestamps: true
});

module.exports = EmailTemplate;