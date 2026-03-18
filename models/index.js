const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

// WhatsAppMessage is defined in its own file
const WhatsAppMessage = require('./WhatsAppMessage');

// ── LeadNote ─────────────────────────────────────────────────
const LeadNote = sequelize.define('LeadNote', {
  id:     { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  leadId: { type: DataTypes.INTEGER, allowNull: false },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  note:   { type: DataTypes.TEXT, allowNull: false }
}, { tableName: 'lead_notes', timestamps: true });

// ── ActivityLog ───────────────────────────────────────────────
const ActivityLog = sequelize.define('ActivityLog', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  leadId:      { type: DataTypes.INTEGER },
  userId:      { type: DataTypes.INTEGER },
  action:      { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT },
  metadata:    { type: DataTypes.TEXT }
}, { tableName: 'activity_logs', updatedAt: false });

// ── FollowUp ──────────────────────────────────────────────────
const FollowUp = sequelize.define('FollowUp', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  leadId:      { type: DataTypes.INTEGER, allowNull: false },
  userId:      { type: DataTypes.INTEGER, allowNull: false },
  scheduledAt: { type: DataTypes.DATE, allowNull: false },
  note:        { type: DataTypes.TEXT },
  type:        { type: DataTypes.ENUM('call','whatsapp','email','meeting'), defaultValue: 'call' },
  status:      { type: DataTypes.ENUM('pending','done','missed'), defaultValue: 'pending' },
  completedAt: { type: DataTypes.DATE }
}, { tableName: 'follow_ups', timestamps: true });

// ── Campaign ──────────────────────────────────────────────────
const Campaign = sequelize.define('Campaign', {
  id:           { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  name:         { type: DataTypes.STRING(150), allowNull: false },
  type:         { type: DataTypes.ENUM('whatsapp','email'), allowNull: false },
  status:       { type: DataTypes.ENUM('draft','scheduled','running','completed','failed'), defaultValue: 'draft' },
  templateName: { type: DataTypes.STRING(100) },
  subject:      { type: DataTypes.STRING(255) },
  body:         { type: DataTypes.TEXT },
  mediaUrl:     { type: DataTypes.STRING(500) },
  scheduledAt:  { type: DataTypes.DATE },
  sentAt:       { type: DataTypes.DATE },
  totalTargets: { type: DataTypes.INTEGER, defaultValue: 0 },
  totalSent:    { type: DataTypes.INTEGER, defaultValue: 0 },
  totalFailed:  { type: DataTypes.INTEGER, defaultValue: 0 },
  totalOpened:  { type: DataTypes.INTEGER, defaultValue: 0 },
  createdBy:    { type: DataTypes.INTEGER }
}, { tableName: 'campaigns', timestamps: true });

// ── CampaignRecipient ─────────────────────────────────────────
const CampaignRecipient = sequelize.define('CampaignRecipient', {
  id:          { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  campaignId:  { type: DataTypes.INTEGER, allowNull: false },
  leadId:      { type: DataTypes.INTEGER },
  phone:       { type: DataTypes.STRING(20) },
  email:       { type: DataTypes.STRING(150) },
  status:      { type: DataTypes.ENUM('pending','sent','delivered','read','failed','opened'), defaultValue: 'pending' },
  sentAt:      { type: DataTypes.DATE },
  errorMsg:    { type: DataTypes.STRING(500) },
  waMessageId: { type: DataTypes.STRING(100) }
}, { tableName: 'campaign_recipients', timestamps: true });

// ── EmailLog ──────────────────────────────────────────────────
const EmailLog = sequelize.define('EmailLog', {
  id:         { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  leadId:     { type: DataTypes.INTEGER },
  toEmail:    { type: DataTypes.STRING(150), allowNull: false },
  subject:    { type: DataTypes.STRING(255) },
  body:       { type: DataTypes.TEXT },
  status:     { type: DataTypes.ENUM('sent','failed','opened'), defaultValue: 'sent' },
  openedAt:   { type: DataTypes.DATE },
  campaignId: { type: DataTypes.INTEGER }
}, { tableName: 'email_logs', timestamps: true });

// ── ChatbotFlow ───────────────────────────────────────────────
const ChatbotFlow = sequelize.define('ChatbotFlow', {
  id:       { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
  keyword:  { type: DataTypes.STRING(100), allowNull: false },
  response: { type: DataTypes.TEXT, allowNull: false },
  action:   { type: DataTypes.ENUM('capture_name','capture_requirement','save_lead','assign_tag','send_menu','end'), defaultValue: 'end' },
  nextStep: { type: DataTypes.INTEGER },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
}, { tableName: 'chatbot_flows', timestamps: true });

module.exports = {
  LeadNote,
  ActivityLog,
  FollowUp,
  WhatsAppMessage,
  Campaign,
  CampaignRecipient,
  EmailLog,
  ChatbotFlow
};