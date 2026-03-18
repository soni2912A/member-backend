
const User       = require('./User');
const Lead       = require('./Lead');
const CallLog    = require('./calllog');          
const EmailTemplate = require('./Emailtemplate'); 
const LeadForm   = require('./Leadform');         
const LeadTableField = require('./Leadtablefield'); 

const {
  LeadNote,
  ActivityLog,
  FollowUp,
  WhatsAppMessage,
  Campaign,
  CampaignRecipient,
  EmailLog,
  ChatbotFlow
} = require('./index');


User.hasMany(Lead,              { foreignKey: 'assignedTo', as: 'assignedLeads' });
Lead.belongsTo(User,            { foreignKey: 'assignedTo', as: 'assignee' });


Lead.hasMany(LeadNote,          { foreignKey: 'leadId', as: 'notes' });
LeadNote.belongsTo(Lead,        { foreignKey: 'leadId' });
LeadNote.belongsTo(User,        { foreignKey: 'userId', as: 'author' });


Lead.hasMany(FollowUp,          { foreignKey: 'leadId', as: 'followUps' });
FollowUp.belongsTo(Lead,        { foreignKey: 'leadId' });
FollowUp.belongsTo(User,        { foreignKey: 'userId', as: 'scheduledBy' });

Lead.hasMany(ActivityLog,       { foreignKey: 'leadId', as: 'activities' });
ActivityLog.belongsTo(User,     { foreignKey: 'userId', as: 'actor' });


Lead.hasMany(WhatsAppMessage,   { foreignKey: 'leadId', as: 'messages' });


Campaign.hasMany(CampaignRecipient,   { foreignKey: 'campaignId', as: 'recipients' });
CampaignRecipient.belongsTo(Campaign, { foreignKey: 'campaignId' });


Campaign.hasMany(CallLog,       { foreignKey: 'campaignId', as: 'callLogs' });
CallLog.belongsTo(Campaign,     { foreignKey: 'campaignId' });


Lead.hasMany(CallLog,           { foreignKey: 'leadId', as: 'callLogs' });
CallLog.belongsTo(Lead,         { foreignKey: 'leadId' });
CallLog.belongsTo(User,         { foreignKey: 'userId', as: 'caller' });


User.hasMany(EmailTemplate,     { foreignKey: 'createdBy', as: 'emailTemplates' });
EmailTemplate.belongsTo(User,   { foreignKey: 'createdBy', as: 'creator' });


User.hasMany(LeadForm,          { foreignKey: 'createdBy', as: 'forms' });
LeadForm.belongsTo(User,        { foreignKey: 'createdBy', as: 'creator' });
Campaign.hasMany(LeadForm,      { foreignKey: 'campaignId', as: 'forms' });


User.hasMany(LeadTableField,    { foreignKey: 'userId', as: 'tableFields' });
LeadTableField.belongsTo(User,  { foreignKey: 'userId' });

module.exports = {
  User, Lead,
  LeadNote, ActivityLog, FollowUp,
  WhatsAppMessage, Campaign, CampaignRecipient, EmailLog, ChatbotFlow,
  CallLog,         
  EmailTemplate,   
  LeadForm,        
  LeadTableField   
};