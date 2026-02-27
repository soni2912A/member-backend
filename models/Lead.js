const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Lead = sequelize.defines('Lead',
    {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primarykey: true},
    name: {type: DataTypes.STRING(100),}    }
)