const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');




const LeadTableField = sequelize.define('LeadTableField', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false   
  },
  fieldName: {
    type: DataTypes.STRING(100),
    allowNull: false   
  },
  fieldLabel: {
    type: DataTypes.STRING(100),
    allowNull: false   
  },
  isVisible: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0    
  }
}, {
  tableName: 'lead_table_fields',
  timestamps: true
});

module.exports = LeadTableField;