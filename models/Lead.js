const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Lead = sequelize.define('Lead', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(150)
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  company: {
    type: DataTypes.STRING(100)
  },
  requirement: {
    type: DataTypes.TEXT
  },
  source: {
    type: DataTypes.ENUM('website','landing_page','facebook','google','whatsapp','manual','api'),
    defaultValue: 'manual'
  },
  status: {
    type: DataTypes.ENUM('new','hot','warm','cold','converted','lost'),
    defaultValue: 'new'
  },
  followUpDate: {
    type: DataTypes.DATEONLY
  },
  assignedTo: {
    type: DataTypes.INTEGER
  },
  dealValue: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  isDuplicate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'leads',
  timestamps: true
});

module.exports = Lead;