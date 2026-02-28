const User = require('./User');
const Lead = require('./Lead');
const { LeadNote, ActivityLog, FollowUp, WhatsAppMessage, Campaign, CampaignRecipient, EmailLog } = require('./index');

User.hasMany(Lead,              { foreignKey: 'assignedTo', as: 'assignedLeads' });
Lead.belongsTo(User,            { foreignKey: 'assignedTo', as: 'assignee' });

Lead.hasMany(LeadNote,          { foreignKey: 'leadId', as: 'notes' });
LeadNote.belongsTo(Lead,        { foreignKey: 'leadId' });
LeadNote.belongsTo(User,        { foreignKey: 'userId', as: 'author' });

Lead.hasMany(FollowUp,          { foreignKey: 'leadId', as: 'followUps' });
FollowUp.belongsTo(Lead,        { foreignKey: 'leadId' });
FollowUp.belongsTo(User,        { foreignKey: 'userId', as: 'scheduledBy' });

Lead.hasMany(ActivityLog,       { foreignKey: 'leadId', as: 'activities' });
Lead.hasMany(WhatsAppMessage,   { foreignKey: 'leadId', as: 'messages' });

Campaign.hasMany(CampaignRecipient,   { foreignKey: 'campaignId', as: 'recipients' });
CampaignRecipient.belongsTo(Campaign, { foreignKey: 'campaignId' });

module.exports = { User, Lead, LeadNote, ActivityLog, FollowUp, WhatsAppMessage, Campaign, CampaignRecipient, EmailLog };