const nodemailer = require('nodemailer');
const { Op }     = require('sequelize');
const Lead       = require('../../models/Lead');
const { Campaign, CampaignRecipient, EmailLog } = require('../../models');

const getTransporter = () => nodemailer.createTransport({
  host:   process.env.SMTP_HOST,
  port:   parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_PORT === '465',
  auth:   { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});


exports.sendSingleEmail = async (req, res) => {
  try {
    const { leadId, subject, html } = req.body;
    if (!leadId || !subject || !html)
      return res.status(400).json({ success: false, message: 'leadId, subject, and html are required' });

    const lead = await Lead.findByPk(leadId);
    if (!lead?.email)
      return res.status(400).json({ success: false, message: 'Lead not found or has no email address' });

    await getTransporter().sendMail({ from: process.env.EMAIL_FROM, to: lead.email, subject, html });
    await EmailLog.create({ leadId, toEmail: lead.email, subject, body: html, status: 'sent' });

    res.json({ success: true, message: `Email sent to ${lead.email}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createEmailCampaign = async (req, res) => {
  try {
    const { name, subject, body, scheduledAt, recipientFilters } = req.body;
    if (!name || !subject || !body)
      return res.status(400).json({ success: false, message: 'name, subject, and body are required' });

    const campaign = await Campaign.create({
      name, type: 'email', subject, body,
      scheduledAt: scheduledAt || null,
      status:      scheduledAt ? 'scheduled' : 'draft',
      createdBy:   req.user.id
    });

    if (recipientFilters) {
      const where = {};
      if (recipientFilters.status) where.status = recipientFilters.status;
      if (recipientFilters.source) where.source = recipientFilters.source;
      if (recipientFilters.tags)   where.tags   = { [Op.like]: `%${recipientFilters.tags}%` };

      const leads     = await Lead.findAll({ where });
      const withEmail = leads.filter(l => l.email);

      if (withEmail.length) {
        await CampaignRecipient.bulkCreate(
          withEmail.map(l => ({ campaignId: campaign.id, leadId: l.id, email: l.email })),
          { ignoreDuplicates: true }
        );
        await campaign.update({ totalTargets: withEmail.length });
      }
    }

    res.status(201).json({ success: true, data: campaign, message: 'Email campaign created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.addRecipients = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, type: 'email', createdBy: req.user.id } });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (['running', 'completed'].includes(campaign.status))
      return res.status(400).json({ success: false, message: 'Cannot modify a running or completed campaign' });

    const { leadIds, status, source, tags } = req.body;
    const where = {};
    if (leadIds?.length) where.id     = leadIds;
    if (status)          where.status = status;
    if (source)          where.source = source;
    if (tags)            where.tags   = { [Op.like]: `%${tags}%` };

    const leads = await Lead.findAll({ where });
    const valid = leads.filter(l => l.email);

    await CampaignRecipient.bulkCreate(
      valid.map(l => ({ campaignId: campaign.id, leadId: l.id, email: l.email })),
      { ignoreDuplicates: true }
    );

    const total = await CampaignRecipient.count({ where: { campaignId: campaign.id } });
    await campaign.update({ totalTargets: total });

    res.json({ success: true, message: `${valid.length} email recipients added`, totalRecipients: total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.sendCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, type: 'email', createdBy: req.user.id } });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (['running', 'completed'].includes(campaign.status))
      return res.status(400).json({ success: false, message: 'Campaign already sent or running' });

    const recipients = await CampaignRecipient.findAll({ where: { campaignId: campaign.id, status: 'pending' } });
    if (!recipients.length)
      return res.status(400).json({ success: false, message: 'No pending recipients. Add recipients first.' });

    await campaign.update({ status: 'running' });
    res.json({ success: true, message: `Email campaign started. Sending to ${recipients.length} contacts.` });

    _processEmailCampaign(campaign, recipients); 
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const _processEmailCampaign = async (campaign, recipients) => {
  const transporter = getTransporter();
  let sent = 0, failed = 0;
  for (const r of recipients) {
    try {
      await transporter.sendMail({ from: process.env.EMAIL_FROM, to: r.email, subject: campaign.subject, html: campaign.body });
      await r.update({ status: 'sent', sentAt: new Date() });
      await EmailLog.create({ leadId: r.leadId, toEmail: r.email, subject: campaign.subject, body: campaign.body, status: 'sent', campaignId: campaign.id });
      sent++;
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (err) {
      await r.update({ status: 'failed', errorMsg: err.message });
      failed++;
    }
  }
  await campaign.update({ status: 'completed', sentAt: new Date(), totalSent: sent, totalFailed: failed });
  console.log(`[Email Campaign ${campaign.id}] Sent: ${sent}, Failed: ${failed}`);
};


exports.getCampaignAnalytics = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    const logs  = await EmailLog.findAll({ where: { campaignId: campaign.id } });
    const stats = logs.reduce((acc, l) => { acc[l.status] = (acc[l.status] || 0) + 1; return acc; }, {});
    const openRate = campaign.totalSent ? ((stats.opened || 0) / campaign.totalSent * 100).toFixed(1) : 0;

    res.json({ success: true, data: { campaign, stats, openRate } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};