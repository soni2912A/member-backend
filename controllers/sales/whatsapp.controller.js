// const axios = require('axios');
// const Lead = require('../../models/Lead');
// const { WhatsAppMessage, ActivityLog } = require('../../models');

// const GREEN_URL = () => `https://api.green-api.com/waInstance${process.env.GREEN_API_INSTANCE_ID}/sendMessage/${process.env.GREEN_API_TOKEN}`;

// exports.sendReply = async (req, res) => {
//   try {
//     const { leadId, message } = req.body;
//     if (!leadId || !message)
//       return res.status(400).json({ success: false, message: 'leadId and message are required' });

//     const lead = await Lead.findOne({ where: { id: leadId, assignedTo: req.user.id } });
//     if (!lead)
//       return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });
//     if (!lead.phone)
//       return res.status(400).json({ success: false, message: 'Lead has no phone number' });

//     const chatId = lead.phone + '@c.us';

//     const response = await axios.post(GREEN_URL(), {
//       chatId: chatId,
//       message: message
//     });

//     await WhatsAppMessage.create({
//       leadId: lead.id,
//       phone: lead.phone,
//       direction: 'outbound',
//       messageType: 'text',
//       content: message,
//       waMessageId: response.data.idMessage,
//       status: 'sent'
//     });

//     await ActivityLog.create({
//       leadId: lead.id,
//       userId: req.user.id,
//       action: 'whatsapp_sent',
//       description: 'Manual WhatsApp reply sent to ' + lead.phone
//     });

//     res.json({ success: true, message: 'WhatsApp message sent', messageId: response.data.idMessage });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.response?.data || err.message });
//   }
// };

// exports.getChatHistory = async (req, res) => {
//   try {
//     const lead = await Lead.findOne({ where: { id: req.params.leadId, assignedTo: req.user.id } });
//     if (!lead)
//       return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

//     const messages = await WhatsAppMessage.findAll({
//       where: { leadId: req.params.leadId },
//       order: [['sentAt', 'ASC']]
//     });

//     res.json({ success: true, data: messages });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };
const axios = require('axios');
const Lead = require('../../models/Lead');
const WhatsAppMessage = require('../../models/WhatsAppMessage');

const GREEN_URL = () => {
  const id = (process.env.GREEN_API_INSTANCE_ID || '').trim();
  const token = (process.env.GREEN_API_TOKEN || '').trim();
  return `https://api.green-api.com/waInstance${id}/sendMessage/${token}`;
};

const sendReply = async (req, res) => {
  try {
    const { leadId, message } = req.body;

    if (!leadId || !message)
      return res.status(400).json({ success: false, message: 'leadId and message required' });

    const lead = await Lead.findOne({ where: { id: leadId, assignedTo: req.user.id } });

    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    if (!lead.phone)
      return res.status(400).json({ success: false, message: 'Lead has no phone' });

    const chatId = lead.phone.toString().trim() + '@c.us';
    const url = GREEN_URL();

    console.log('📱 Sending WhatsApp to:', chatId);
    console.log('🌐 URL:', url);

    const response = await axios.post(url, { chatId, message });

    await WhatsAppMessage.create({
      leadId:    lead.id,
      phone:     lead.phone,
      message:   message,
      type:      'sent',
      status:    'sent',
      messageId: response.data.idMessage || null,
      sentBy:    req.user.id
    });

    return res.json({
      success: true,
      message: 'WhatsApp message sent!',
      messageId: response.data.idMessage
    });

  } catch (err) {
    console.error('❌ WhatsApp Error:', err.response?.data || err.message);
    return res.status(500).json({
      success: false,
      message: err.response?.data || err.message
    });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const lead = await Lead.findOne({
      where: { id: req.params.leadId, assignedTo: req.user.id }
    });

    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found' });

    const messages = await WhatsAppMessage.findAll({
      where: { leadId: req.params.leadId },
      order: [['created_at', 'ASC']]
    });

    return res.json({ success: true, data: messages });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { sendReply, getChatHistory };
