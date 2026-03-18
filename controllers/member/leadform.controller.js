const LeadForm = require('../../models/Leadform');


exports.getAll = async (req, res) => {
  try {
    const forms = await LeadForm.findAll({
      where: { createdBy: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: forms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getOne = async (req, res) => {
  try {
    const form = await LeadForm.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!form) return res.status(404).json({ success: false, message: 'Form not found' });
    res.json({ success: true, data: form });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.create = async (req, res) => {
  try {
    const { name, fields, campaignId } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'name is required' });

    const form = await LeadForm.create({
      name,
      fields:     fields     || [],
      campaignId: campaignId || null,
      createdBy:  req.user.id
    });
    res.status(201).json({ success: true, data: form, message: 'Form created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.update = async (req, res) => {
  try {
    const form = await LeadForm.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!form) return res.status(404).json({ success: false, message: 'Form not found' });

    const { name, fields, campaignId, isActive } = req.body;
    await form.update({ name, fields, campaignId, isActive });
    res.json({ success: true, data: form, message: 'Form updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.remove = async (req, res) => {
  try {
    const form = await LeadForm.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!form) return res.status(404).json({ success: false, message: 'Form not found' });
    await form.destroy();
    res.json({ success: true, message: 'Form deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};