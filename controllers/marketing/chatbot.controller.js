const { ChatbotFlow } = require('../../models');

exports.getFlows = async (req, res) => {
  try {
    const flows = await ChatbotFlow.findAll({ order: [['createdAt', 'ASC']] });
    res.json({ success: true, data: flows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.createFlow = async (req, res) => {
  try {
    const { keyword, response, action, nextStep } = req.body;
    if (!keyword || !response)
      return res.status(400).json({ success: false, message: 'keyword and response are required' });

    const exists = await ChatbotFlow.findOne({ where: { keyword: keyword.toLowerCase().trim() } });
    if (exists)
      return res.status(409).json({ success: false, message: 'A flow with this keyword already exists' });

    const flow = await ChatbotFlow.create({
      keyword:  keyword.toLowerCase().trim(),
      response, action: action || 'end',
      nextStep: nextStep || null
    });
    res.status(201).json({ success: true, data: flow, message: 'Chatbot flow created' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.updateFlow = async (req, res) => {
  try {
    const flow = await ChatbotFlow.findByPk(req.params.id);
    if (!flow) return res.status(404).json({ success: false, message: 'Flow not found' });

    const { keyword, response, action, nextStep, isActive } = req.body;
    await flow.update({
      keyword:  keyword   ? keyword.toLowerCase().trim() : flow.keyword,
      response: response  || flow.response,
      action:   action    || flow.action,
      nextStep: nextStep  !== undefined ? nextStep  : flow.nextStep,
      isActive: isActive  !== undefined ? isActive  : flow.isActive
    });

    res.json({ success: true, data: flow, message: 'Flow updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleFlow = async (req, res) => {
  try {
    const flow = await ChatbotFlow.findByPk(req.params.id);
    if (!flow) return res.status(404).json({ success: false, message: 'Flow not found' });

    await flow.update({ isActive: !flow.isActive });
    res.json({ success: true, data: flow, message: `Flow ${flow.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.deleteFlow = async (req, res) => {
  try {
    const flow = await ChatbotFlow.findByPk(req.params.id);
    if (!flow) return res.status(404).json({ success: false, message: 'Flow not found' });

    await flow.destroy();
    res.json({ success: true, message: 'Flow deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.testKeyword = async (req, res) => {
  try {
    const { keyword } = req.body;
    if (!keyword)
      return res.status(400).json({ success: false, message: 'keyword is required' });

    const flow = await ChatbotFlow.findOne({
      where: { keyword: keyword.toLowerCase().trim(), isActive: true }
    });

    if (!flow)
      return res.json({ success: true, matched: false, message: 'No active flow found for this keyword' });

    res.json({ success: true, matched: true, data: flow });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};