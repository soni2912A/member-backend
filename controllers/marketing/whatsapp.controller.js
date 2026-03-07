const axios = require('axios');
const { Op } = require('sequelize');
const Lead = require('../../models/Lead');
const { Campaign, CampaignRecipient } = require('../../models');

const GREEN_URL = () => {
  const id    = (process.env.GREEN_API_INSTANCE_ID || '').trim();
  const token = (process.env.GREEN_API_TOKEN || '').trim();
  if (!id || !token) throw new Error('GREEN_API_INSTANCE_ID or GREEN_API_TOKEN is not set in .env');
  return `https://api.green-api.com/waInstance${id}/sendMessage/${token}`;
};
// BUG FIX: strip leading '+' — Green API requires 919876543210@c.us, not +919876543210@c.us
const formatChatId = (phone) => phone.toString().trim().replace(/^\+/, '') + '@c.us';

exports.createCampaign = async (req, res) => {
  try {
    const { name, body, scheduledAt, recipientFilters } = req.body;
    if (!name || !body)
      return res.status(400).json({ success: false, message: 'name and body are required' });

    const campaign = await Campaign.create({
      name,
      type: 'whatsapp',
      body: body,
      scheduledAt: scheduledAt || null,
      status: scheduledAt ? 'scheduled' : 'draft',
      createdBy: req.user.id
    });

    if (recipientFilters) {
      const where = {};
      if (recipientFilters.status) where.status = recipientFilters.status;
      if (recipientFilters.source) where.source = recipientFilters.source;
      if (recipientFilters.tags) where.tags = { [Op.like]: '%' + recipientFilters.tags + '%' };

      const leads = await Lead.findAll({ where });
      const withPhone = leads.filter(l => l.phone);

      if (withPhone.length) {
        await CampaignRecipient.bulkCreate(
          withPhone.map(l => ({ campaignId: campaign.id, leadId: l.id, phone: l.phone })),
          { ignoreDuplicates: true }
        );
        await campaign.update({ totalTargets: withPhone.length });
      }
    }

    res.status(201).json({ success: true, data: campaign, message: 'WhatsApp campaign created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addRecipients = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, type: 'whatsapp', createdBy: req.user.id } });
    if (!campaign)
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (['running', 'completed'].includes(campaign.status))
      return res.status(400).json({ success: false, message: 'Cannot modify a running or completed campaign' });

    const { leadIds, status, source, tags } = req.body;
    const where = {};
    if (leadIds?.length) where.id = leadIds;
    if (status) where.status = status;
    if (source) where.source = source;
    if (tags) where.tags = { [Op.like]: '%' + tags + '%' };

    const leads = await Lead.findAll({ where });
    const valid = leads.filter(l => l.phone);

    await CampaignRecipient.bulkCreate(
      valid.map(l => ({ campaignId: campaign.id, leadId: l.id, phone: l.phone })),
      { ignoreDuplicates: true }
    );

    const total = await CampaignRecipient.count({ where: { campaignId: campaign.id } });
    await campaign.update({ totalTargets: total });

    res.json({ success: true, message: valid.length + ' recipients added', totalRecipients: total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.sendCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, type: 'whatsapp', createdBy: req.user.id } });
    if (!campaign)
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (['running', 'completed'].includes(campaign.status))
      return res.status(400).json({ success: false, message: 'Campaign already sent or running' });

    const recipients = await CampaignRecipient.findAll({ where: { campaignId: campaign.id, status: 'pending' } });
    if (!recipients.length)
      return res.status(400).json({ success: false, message: 'No pending recipients found' });

    await campaign.update({ status: 'running' });
    res.json({ success: true, message: 'Campaign started. Sending to ' + recipients.length + ' contacts.' });

    _processBulkSend(campaign, recipients);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const _processBulkSend = async (campaign, recipients) => {
  let sent = 0, failed = 0;
  for (const r of recipients) {
    try {
      const response = await axios.post(GREEN_URL(), {
        chatId: formatChatId(r.phone),
        message: campaign.body
      });

      await r.update({ status: 'sent', sentAt: new Date(), waMessageId: response.data.idMessage });
      sent++;
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (err) {
      // BUG FIX: err.response?.data can be an object — must stringify or it saves "[object Object]"
      const errMsg = typeof err.response?.data === 'object'
        ? JSON.stringify(err.response.data)
        : (err.response?.data || err.message);
      await r.update({ status: 'failed', errorMsg: String(errMsg).slice(0, 500) });
      failed++;
    }
  }
  await campaign.update({ status: 'completed', sentAt: new Date(), totalSent: sent, totalFailed: failed });
  console.log('Campaign ' + campaign.id + ' Done. Sent: ' + sent + ', Failed: ' + failed);
};

exports.getCampaignAnalytics = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!campaign)
      return res.status(404).json({ success: false, message: 'Campaign not found' });

    const recipients = await CampaignRecipient.findAll({ where: { campaignId: campaign.id } });
    const stats = recipients.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});

    res.json({ success: true, data: { campaign, stats } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFailedRecipients = async (req, res) => {
  try {
    const failed = await CampaignRecipient.findAll({
      where: { campaignId: req.params.id, status: 'failed' },
      include: [{ model: Lead, attributes: ['id', 'name', 'phone'] }]
    });
    res.json({ success: true, data: failed, count: failed.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};