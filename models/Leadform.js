const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


const LeadForm = sequelize.define('LeadForm', {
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
  fields: {
    type: DataTypes.JSON,
    defaultValue: []   
  },
  campaignId: {
    type: DataTypes.INTEGER,
    allowNull: true    
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  submissions: {
    type: DataTypes.INTEGER,
    defaultValue: 0    
  }
}, {
  tableName: 'lead_forms',
  timestamps: true
});

module.exports = LeadForm;