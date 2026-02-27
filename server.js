require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const  morgan = require('morgan');
const bodyparser = require('body-parser');
const rateLimit = require('./config/database');
require('./models/associations');


const app = express();



// app.use(helmet());