const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const WhatsAppMessage = sequelize.define('WhatsAppMessage', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  leadId: {
    type: DataTypes.INTEGER,
    field: 'lead_id'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT
  },
  type: {
    type: DataTypes.ENUM('sent', 'received'),
    defaultValue: 'sent'
  },
  status: {
    type: DataTypes.ENUM('pending', 'sent', 'delivered', 'read', 'failed'),
    defaultValue: 'pending'
  },
  messageId: {
    type: DataTypes.STRING(100),
    field: 'message_id'
  },
  sentBy: {
    type: DataTypes.INTEGER,
    field: 'sent_by'
  }
}, {
  tableName: 'whatsapp_messages',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = WhatsAppMessage;