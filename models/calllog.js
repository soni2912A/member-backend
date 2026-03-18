const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');


const CallLog = sequelize.define('CallLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  leadId: {
    type: DataTypes.INTEGER,
    allowNull: true  
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false  
  },
  campaignId: {
    type: DataTypes.INTEGER,
    allowNull: true   
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  direction: {
    type: DataTypes.ENUM('inbound', 'outbound'),
    defaultValue: 'outbound'
  },
  status: {
    type: DataTypes.ENUM('completed', 'missed', 'busy', 'failed', 'no_answer'),
    defaultValue: 'completed'
  },
  durationSeconds: {
    type: DataTypes.INTEGER,
    defaultValue: 0   
  },
  calledAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'call_logs',
  timestamps: true
});

module.exports = CallLog;