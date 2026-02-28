const axios = require('axios');
const Lead  = require('../../models/Lead');
const { WhatsAppMessage, ActivityLog } = require('../../models');

const WA_URL  = () => `${process.env.WHATSAPP_API_URL}/${process.env.WHATSAPP_PHONE_NUMBER_ID}`;
const HEADERS = () => ({ Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' });


exports.sendReply = async (req, res) => {
  try {
    const { leadId, message } = req.body;
    if (!leadId || !message)
      return res.status(400).json({ success: false, message: 'leadId and message are required' });

    const lead = await Lead.findOne({ where: { id: leadId, assignedTo: req.user.id } });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });
    if (!lead.phone)
      return res.status(400).json({ success: false, message: 'Lead has no phone number' });

    const response = await axios.post(`${WA_URL()}/messages`, {
      messaging_product: 'whatsapp',
      to:   lead.phone,
      type: 'text',
      text: { body: message }
    }, { headers: HEADERS() });

    const waId = response.data.messages[0].id;

    await WhatsAppMessage.create({
      leadId:      lead.id,
      phone:       lead.phone,
      direction:   'outbound',
      messageType: 'text',
      content:     message,
      waMessageId: waId,
      status:      'sent'
    });

    await ActivityLog.create({
      leadId:      lead.id,
      userId:      req.user.id,
      action:      'whatsapp_sent',
      description: `Manual WhatsApp reply sent to ${lead.phone}`
    });

    res.json({ success: true, message: 'WhatsApp message sent', waMessageId: waId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.response?.data?.error?.message || err.message });
  }
};



exports.getChatHistory = async (req, res) => {
  try {
    const lead = await Lead.findOne({ where: { id: req.params.leadId, assignedTo: req.user.id } });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    const messages = await WhatsAppMessage.findAll({
      where: { leadId: req.params.leadId },
      order: [['sentAt', 'ASC']]
    });

    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};