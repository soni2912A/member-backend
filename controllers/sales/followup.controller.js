const { Op }  = require('sequelize');
const Lead    = require('../../models/Lead');
const { FollowUp, ActivityLog } = require('../../models');


exports.scheduleFollowUp = async (req, res) => {
  try {
    const { leadId, scheduledAt, note, type } = req.body;
    if (!leadId || !scheduledAt)
      return res.status(400).json({ success: false, message: 'leadId and scheduledAt are required' });

    const lead = await Lead.findOne({ where: { id: leadId, assignedTo: req.user.id } });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    const followUp = await FollowUp.create({
      leadId, userId: req.user.id, scheduledAt,
      note:   note || null,
      type:   type || 'call'
    });

    // Sync lead's followUpDate field
    await lead.update({ followUpDate: new Date(scheduledAt).toISOString().split('T')[0] });
    await ActivityLog.create({
      leadId, userId: req.user.id,
      action:      'followup_scheduled',
      description: `Follow-up (${type || 'call'}) scheduled for ${scheduledAt}`
    });

    res.status(201).json({ success: true, data: followUp, message: 'Follow-up scheduled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getMyFollowUps = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const where = { userId: req.user.id };

    if (status) where.status = status;
    else        where.status = 'pending'; 

    if (date) where.scheduledAt = { [Op.between]: [`${date} 00:00:00`, `${date} 23:59:59`] };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await FollowUp.findAndCountAll({
      where,
      include: [{ model: Lead, attributes: ['id', 'name', 'phone', 'email', 'status', 'company'] }],
      order:   [['scheduledAt', 'ASC']],
      limit:   parseInt(limit),
      offset
    });

    res.json({ success: true, data: rows, total: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getTodaysFollowUps = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const rows  = await FollowUp.findAll({
      where: {
        userId:      req.user.id,
        status:      'pending',
        scheduledAt: { [Op.between]: [`${today} 00:00:00`, `${today} 23:59:59`] }
      },
      include: [{ model: Lead, attributes: ['id', 'name', 'phone', 'email', 'status', 'requirement'] }],
      order:   [['scheduledAt', 'ASC']]
    });
    res.json({ success: true, data: rows, count: rows.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.completeFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!followUp)
      return res.status(404).json({ success: false, message: 'Follow-up not found' });

    await followUp.update({ status: 'done', completedAt: new Date(), note: req.body.note || followUp.note });
    await ActivityLog.create({
      leadId:      followUp.leadId,
      userId:      req.user.id,
      action:      'followup_completed',
      description: 'Follow-up marked as done'
    });

    res.json({ success: true, data: followUp, message: 'Follow-up marked as done' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.missFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!followUp)
      return res.status(404).json({ success: false, message: 'Follow-up not found' });

    await followUp.update({ status: 'missed' });
    res.json({ success: true, message: 'Follow-up marked as missed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.updateFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!followUp)
      return res.status(404).json({ success: false, message: 'Follow-up not found' });

    const { scheduledAt, note, type } = req.body;
    await followUp.update({
      scheduledAt: scheduledAt || followUp.scheduledAt,
      note:        note        || followUp.note,
      type:        type        || followUp.type
    });
    res.json({ success: true, data: followUp, message: 'Follow-up updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};