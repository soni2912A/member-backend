const { Sequelize } = require('sequelize');

const db = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_user,
  process.env.DB_PASSWORD,
  {
    host:    process.env.DB_HOST,
    port:    3306,
    dialect: 'mysql',
    logging: false,
    pool: {
      max:     10,
      min:     0,
      acquire: 30000,
      idle:    10000
    }
  }
);

module.exports = { sequelize: db };