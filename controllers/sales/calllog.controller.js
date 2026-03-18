const { Op } = require('sequelize');
const CallLog  = require('../../models/calllog');
const Lead     = require('../../models/Lead');
const { ActivityLog } = require('../../models');

exports.logCall = async (req, res) => {
  try {
    const { leadId, phone, direction, status, durationSeconds, notes, campaignId } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'phone is required' });

    const callLog = await CallLog.create({
      leadId:      leadId || null,
      userId:      req.user.id,
      campaignId:  campaignId || null,
      phone,
      direction:   direction   || 'outbound',
      status:      status      || 'completed',
      durationSeconds: durationSeconds || 0,
      notes:       notes || null,
      calledAt:    new Date()
    });

    if (leadId) {
      await ActivityLog.create({
        leadId,
        userId:      req.user.id,
        action:      'call_logged',
        description: `Call (${status || 'completed'}) — ${durationSeconds || 0}s`
      });
    }

    res.status(201).json({ success: true, data: callLog, message: 'Call logged successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getMyCalls = async (req, res) => {
  try {
    const { status, date, leadId, page = 1, limit = 20 } = req.query;
    const where = { userId: req.user.id };

    if (status) where.status = status;
    if (leadId) where.leadId = leadId;
    if (date) {
      where.calledAt = {
        [Op.between]: [`${date} 00:00:00`, `${date} 23:59:59`]
      };
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await CallLog.findAndCountAll({
      where,
      include: [{ model: Lead, attributes: ['id', 'name', 'phone', 'email', 'status'] }],
      order:   [['calledAt', 'DESC']],
      limit:   parseInt(limit),
      offset
    });

    res.json({ success: true, data: rows, total: count, page: parseInt(page), totalPages: Math.ceil(count / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.callStats = async (req, res) => {
  try {
    const id    = req.user.id;
    const today = new Date().toISOString().split('T')[0];

    const [total, completed, missed, todayTotal] = await Promise.all([
      CallLog.count({ where: { userId: id } }),
      CallLog.count({ where: { userId: id, status: 'completed' } }),
      CallLog.count({ where: { userId: id, status: 'missed' } }),
      CallLog.count({ where: { userId: id, calledAt: { [Op.between]: [`${today} 00:00:00`, `${today} 23:59:59`] } } })
    ]);

    res.json({ success: true, data: { total, completed, missed, todayTotal } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getCall = async (req, res) => {
  try {
    const call = await CallLog.findOne({
      where:   { id: req.params.id, userId: req.user.id },
      include: [{ model: Lead, attributes: ['id', 'name', 'phone', 'email'] }]
    });
    if (!call) return res.status(404).json({ success: false, message: 'Call log not found' });
    res.json({ success: true, data: call });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.deleteCall = async (req, res) => {
  try {
    const call = await CallLog.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!call) return res.status(404).json({ success: false, message: 'Call log not found' });
    await call.destroy();
    res.json({ success: true, message: 'Call log deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};