const EmailTemplate = require('../../models/Emailtemplate');


exports.getAll = async (req, res) => {
  try {
    const templates = await EmailTemplate.findAll({
      where:  { createdBy: req.user.id },
      order:  [['createdAt', 'DESC']]
    });
    res.json({ success: true, data: templates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getOne = async (req, res) => {
  try {
    const template = await EmailTemplate.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, data: template });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.create = async (req, res) => {
  try {
    const { name, subject, body, type } = req.body;
    if (!name || !subject || !body)
      return res.status(400).json({ success: false, message: 'name, subject, body required' });

    const template = await EmailTemplate.create({ name, subject, body, type: type || 'custom', createdBy: req.user.id });
    res.status(201).json({ success: true, data: template, message: 'Template created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const template = await EmailTemplate.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });

    const { name, subject, body, type, isActive } = req.body;
    await template.update({ name, subject, body, type, isActive });
    res.json({ success: true, data: template, message: 'Template updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.remove = async (req, res) => {
  try {
    const template = await EmailTemplate.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    await template.destroy();
    res.json({ success: true, message: 'Template deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};