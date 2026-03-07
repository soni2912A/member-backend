const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WhatsAppMessage = sequelize.define('WhatsAppMessage', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  leadId:      { type: DataTypes.INTEGER },
  phone:       { type: DataTypes.STRING(20), allowNull: false },
  direction:   { type: DataTypes.ENUM('inbound', 'outbound'), allowNull: false },
  messageType: { type: DataTypes.ENUM('text','image','document','video','template'), defaultValue: 'text' },
  content:     { type: DataTypes.TEXT },
  mediaUrl:    { type: DataTypes.STRING(500) },
  waMessageId: { type: DataTypes.STRING(100) },
  status:      { type: DataTypes.ENUM('sent','delivered','read','failed'), defaultValue: 'sent' },
  sentAt:      { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'whatsapp_messages',
  timestamps: true
});

module.exports = WhatsAppMessage;