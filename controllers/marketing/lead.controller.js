const { Op, fn, col } = require('sequelize');
const Lead = require('../../models/Lead');
const User = require('../../models/User');
const { ActivityLog } = require('../../models');

exports.getAllLeads = async (req, res) => {
  try {
    const { status, source, tags, search, assignedTo, startDate, endDate, page = 1, limit = 20 } = req.query;
    const where = {};

    if (status)     where.status     = status;
    if (source)     where.source     = source;
    if (assignedTo) where.assignedTo = assignedTo;
    if (tags)       where.tags       = { [Op.like]: `%${tags}%` };
    if (search) {
      where[Op.or] = [
        { name:    { [Op.like]: `%${search}%` } },
        { phone:   { [Op.like]: `%${search}%` } },
        { email:   { [Op.like]: `%${search}%` } },
        { company: { [Op.like]: `%${search}%` } }
      ];
    }
    if (startDate && endDate)
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Lead.findAndCountAll({
      where,
      include: [{ model: User, as: 'assignee', attributes: ['id', 'name'] }],
      order:   [['createdAt', 'DESC']],
      limit:   parseInt(limit),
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
exports.createLead = async (req, res) => {
  try {
    const { name, phone, email, company, requirement, source, tags } = req.body;
    if (!name || !phone)
      return res.status(400).json({ success: false, message: 'name and phone are required' });

    const existing = await Lead.findOne({ where: { phone } });
    if (existing)
      return res.status(409).json({ success: false, message: 'Lead with this phone already exists', data: existing });

    const lead = await Lead.create({ name, phone, email, company, requirement, source: source || 'manual', tags: tags || [] });
    await ActivityLog.create({ leadId: lead.id, userId: req.user.id, action: 'lead_created', description: 'Lead created by marketing' });

    res.status(201).json({ success: true, data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.importLeads = async (req, res) => {
  try {
    const { leads } = req.body;

    if (!Array.isArray(leads) || leads.length === 0)
      return res.status(400).json({ success: false, message: 'leads must be a non-empty array' });

    let imported = 0, duplicates = 0, errors = 0;
    const failedRows = [];

    for (const row of leads) {
      if (!row.phone) {
        errors++;
        failedRows.push({ row, reason: 'Missing phone number' });
        continue;
      }

      const exists = await Lead.findOne({ where: { phone: row.phone } });
      if (exists) { duplicates++; continue; }

      try {
        await Lead.create({
          name:        row.name        || 'Unknown',
          phone:       row.phone,
          email:       row.email       || null,
          company:     row.company     || null,
          requirement: row.requirement || null,
          source:      row.source      || 'manual',
          status:      'new',
          tags:        Array.isArray(row.tags) ? row.tags : []
        });
        imported++;
      } catch (e) {
        errors++;
        failedRows.push({ row, reason: e.message });
      }
    }

    res.json({
      success: true,
      message: 'Import complete',
      data: { imported, duplicates, errors, failedRows }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.tagLead = async (req, res) => {
  try {
    const { tags } = req.body;
    if (!Array.isArray(tags) || tags.length === 0)
      return res.status(400).json({ success: false, message: 'tags must be a non-empty array' });

    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });

    const merged = [...new Set([...(lead.tags || []), ...tags])];
    await lead.update({ tags: merged });

    await ActivityLog.create({
      leadId:      lead.id,
      userId:      req.user.id,
      action:      'tag_added',
      description: `Tags added: ${tags.join(', ')}`
    });

    res.json({ success: true, data: lead, message: 'Tags updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.removeTag = async (req, res) => {
  try {
    const { tag } = req.body;
    if (!tag) return res.status(400).json({ success: false, message: 'tag is required' });

    const lead = await Lead.findByPk(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });

    const filtered = (lead.tags || []).filter(t => t !== tag);
    await lead.update({ tags: filtered });
    res.json({ success: true, data: lead, message: 'Tag removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getSegment = async (req, res) => {
  try {
    const { tag } = req.params;
    const leads = await Lead.findAll({
      where: { tags: { [Op.like]: `%${tag}%` } },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: leads, count: leads.length, segment: tag });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.leadStats = async (req, res) => {
  try {
    const [byStatus, bySource, total] = await Promise.all([
      Lead.findAll({ attributes: ['status', [fn('COUNT', col('id')), 'count']], group: ['status'] }),
      Lead.findAll({ attributes: ['source', [fn('COUNT', col('id')), 'count']], group: ['source'] }),
      Lead.count()
    ]);
    res.json({ success: true, data: { total, byStatus, bySource } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};