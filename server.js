require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const bodyParser = require('body-parser');
const rateLimit  = require('express-rate-limit');
const { sequelize } = require('./config/database');
require('./models/associations');

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

// ── AUTH ────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth.routes'));

// ── SALES (Member) ──────────────────────────────────────────
app.use('/api/sales/leads',     require('./routes/sales/lead.routes'));
app.use('/api/sales/followups', require('./routes/sales/followup.routes'));
app.use('/api/sales/whatsapp',  require('./routes/sales/whatsapp.routes'));
app.use('/api/sales/calls',     require('./routes/sales/calllog.routes'));     // ✅ NEW

// ── MEMBER SPECIFIC ─────────────────────────────────────────
app.use('/api/member/email-templates', require('./routes/member/emailtemplate.routes')); // ✅ NEW
app.use('/api/member/forms',           require('./routes/member/leadform.routes'));       // ✅ NEW
app.use('/api/member/settings',        require('./routes/member/settings.routes'));       // ✅ NEW

// ── MARKETING ───────────────────────────────────────────────
app.use('/api/marketing/leads',     require('./routes/marketing/lead.routes'));
app.use('/api/marketing/campaigns', require('./routes/marketing/campaign.routes'));
app.use('/api/marketing/whatsapp',  require('./routes/marketing/whatsapp.routes'));
app.use('/api/marketing/email',     require('./routes/marketing/email.routes'));
app.use('/api/marketing/chatbot',   require('./routes/marketing/chatbot.routes'));

// ── HEALTH CHECK ────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: new Date() });
});

// ── 404 ─────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── ERROR HANDLER ────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log(' Database connected');
    await sequelize.sync();
    app.listen(PORT, () => console.log(` Server running on http://localhost:${PORT}`));
  } catch (err) {
    console.error(' Database connection failed:', err.message);
    process.exit(1);
  }
};

startServer();