const { Campaign, CampaignRecipient } = require('../../models');


exports.getMyCampaigns = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 10 } = req.query;
    const where = { createdBy: req.user.id };
    if (type)   where.type   = type;
    if (status) where.status = status;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Campaign.findAndCountAll({
      where,
      order:  [['createdAt', 'DESC']],
      limit:  parseInt(limit),
      offset
    });
    res.json({ success: true, data: rows, total: count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.getCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ where: { id: req.params.id, createdBy: req.user.id } });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.status !== 'draft')
      return res.status(400).json({ success: false, message: 'Only draft campaigns can be deleted' });

    await CampaignRecipient.destroy({ where: { campaignId: campaign.id } });
    await campaign.destroy();
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};