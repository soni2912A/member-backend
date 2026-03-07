const { Op } = require('sequelize');
const Lead   = require('../../models/Lead');
const User   = require('../../models/User');
const { LeadNote, ActivityLog, FollowUp } = require('../../models');


exports.getMyLeads = async (req, res) => {
  try {
    const { status, search, followUpDate, page = 1, limit = 20 } = req.query;
    const where = { assignedTo: req.user.id };

    if (status)       where.status = status;
    if (followUpDate) where.followUpDate = followUpDate;
    if (search) {
      where[Op.or] = [
        { name:  { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Lead.findAndCountAll({
      where,
      order: [['followUpDate', 'ASC'], ['createdAt', 'DESC']],
      limit:  parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getLead = async (req, res) => {
  try {
    const lead = await Lead.findOne({
      where: { id: req.params.id, assignedTo: req.user.id },
      include: [
        { model: LeadNote,    as: 'notes',      include: [{ model: User, as: 'author', attributes: ['id', 'name'] }], separate: true, order: [['createdAt', 'DESC']] },
        { model: FollowUp,    as: 'followUps',  separate: true, order: [['scheduledAt', 'ASC']] },
        { model: ActivityLog, as: 'activities', separate: true, order: [['createdAt', 'DESC']], limit: 30 }
      ]
    });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    res.json({ success: true, data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateLeadStatus = async (req, res) => {
  try {
    const lead = await Lead.findOne({ where: { id: req.params.id, assignedTo: req.user.id } });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    const allowedFields = ['status', 'followUpDate', 'dealValue', 'tags'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const oldStatus = lead.status;
    await lead.update(updates);

    if (oldStatus !== lead.status) {
      await ActivityLog.create({
        leadId:      lead.id,
        userId:      req.user.id,
        action:      'status_changed',
        description: `Status changed from "${oldStatus}" to "${lead.status}"`
      });
    }

    res.json({ success: true, data: lead, message: 'Lead updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.closeDeal = async (req, res) => {
  try {
    const { dealValue, notes } = req.body;
    const lead = await Lead.findOne({ where: { id: req.params.id, assignedTo: req.user.id } });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    await lead.update({ status: 'converted', dealValue: dealValue || lead.dealValue });

    await ActivityLog.create({
      leadId:      lead.id,
      userId:      req.user.id,
      action:      'deal_closed',
      description: `Deal closed. Value: ${dealValue || lead.dealValue}`
    });

    if (notes) {
      await LeadNote.create({ leadId: lead.id, userId: req.user.id, note: `[Deal Closed] ${notes}` });
    }

    res.json({ success: true, message: 'Deal marked as converted', data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.addNote = async (req, res) => {
  try {
    const { note } = req.body;
    if (!note)
      return res.status(400).json({ success: false, message: 'Note content is required' });

    const lead = await Lead.findOne({ where: { id: req.params.id, assignedTo: req.user.id } });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    const created = await LeadNote.create({ leadId: lead.id, userId: req.user.id, note });
    await ActivityLog.create({ leadId: lead.id, userId: req.user.id, action: 'note_added', description: 'Note added' });

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



exports.getNotes = async (req, res) => {
  try {
    const lead = await Lead.findOne({ where: { id: req.params.id, assignedTo: req.user.id } });
    if (!lead)
      return res.status(404).json({ success: false, message: 'Lead not found or not assigned to you' });

    const notes = await LeadNote.findAll({
      where:   { leadId: lead.id },
      include: [{ model: User, as: 'author', attributes: ['id', 'name'] }],
      order:   [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: notes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};




exports.myStats = async (req, res) => {
  try {
    const id    = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    const [total, converted, hot, warm, cold, pending, followUpsToday, revenue] = await Promise.all([
      Lead.count({ where: { assignedTo: id } }),
      Lead.count({ where: { assignedTo: id, status: 'converted' } }),
      Lead.count({ where: { assignedTo: id, status: 'hot' } }),
      Lead.count({ where: { assignedTo: id, status: 'warm' } }),
      Lead.count({ where: { assignedTo: id, status: 'cold' } }),
      Lead.count({ where: { assignedTo: id, status: 'new' } }),
      Lead.count({ where: { assignedTo: id, followUpDate: today } }),
      Lead.sum('dealValue', { where: { assignedTo: id, status: 'converted' } })
    ]);

    const conversionRate = total ? ((converted / total) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      data: { total, converted, hot, warm, cold, pending, followUpsToday, revenue: revenue || 0, conversionRate: parseFloat(conversionRate) }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};