const { sequelize } = require('sequelize');

const sequelize = new sequelize(
    process.env.DB_NAME,
    process.env.DB_user,
    process.env.DB_PASSWORD,
    {
        host:  process.removeListener.DB_HOST,
        prot : 3306,
        dialect: 'mysql',
        logging: false,
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);