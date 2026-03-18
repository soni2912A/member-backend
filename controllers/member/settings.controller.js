const LeadTableField = require('../../models/Leadtablefield');


const DEFAULT_FIELDS = [
  { fieldName: 'name',         fieldLabel: 'Name',           isVisible: true,  sortOrder: 1 },
  { fieldName: 'phone',        fieldLabel: 'Phone',          isVisible: true,  sortOrder: 2 },
  { fieldName: 'email',        fieldLabel: 'Email',          isVisible: true,  sortOrder: 3 },
  { fieldName: 'status',       fieldLabel: 'Status',         isVisible: true,  sortOrder: 4 },
  { fieldName: 'followUpDate', fieldLabel: 'Follow Up Date', isVisible: true,  sortOrder: 5 },
  { fieldName: 'company',      fieldLabel: 'Company',        isVisible: true,  sortOrder: 6 },
  { fieldName: 'dealValue',    fieldLabel: 'Deal Value',     isVisible: true,  sortOrder: 7 },
  { fieldName: 'source',       fieldLabel: 'Source',         isVisible: false, sortOrder: 8 },
  { fieldName: 'tags',         fieldLabel: 'Tags',           isVisible: false, sortOrder: 9 },
  { fieldName: 'requirement',  fieldLabel: 'Requirement',    isVisible: false, sortOrder: 10 }
];


exports.getFields = async (req, res) => {
  try {
    let fields = await LeadTableField.findAll({
      where: { userId: req.user.id },
      order: [['sortOrder', 'ASC']]
    });

    if (fields.length === 0) {
      const toCreate = DEFAULT_FIELDS.map(f => ({ ...f, userId: req.user.id }));
      await LeadTableField.bulkCreate(toCreate);
      fields = await LeadTableField.findAll({
        where: { userId: req.user.id },
        order: [['sortOrder', 'ASC']]
      });
    }

    res.json({ success: true, data: fields });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.updateFields = async (req, res) => {
  try {
    const { fields } = req.body; 
    if (!Array.isArray(fields))
      return res.status(400).json({ success: false, message: 'fields array required' });

    for (const f of fields) {
      await LeadTableField.update(
        { isVisible: f.isVisible, sortOrder: f.sortOrder, fieldLabel: f.fieldLabel },
        { where: { id: f.id, userId: req.user.id } }
      );
    }

    const updated = await LeadTableField.findAll({
      where: { userId: req.user.id },
      order: [['sortOrder', 'ASC']]
    });

    res.json({ success: true, data: updated, message: 'Table fields updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.toggleField = async (req, res) => {
  try {
    const field = await LeadTableField.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!field) return res.status(404).json({ success: false, message: 'Field not found' });

    await field.update({ isVisible: !field.isVisible });
    res.json({ success: true, data: field });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};