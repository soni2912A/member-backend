// const { dataTypes, DataTypes } = require('sequelize');
// const{ sequelize } = require('../config/database');


// const User = sequelize.define('User',{
//     id:    {type:DataTypes.INTEGER, autoIncrement: true, primaryKey: true},
// name: { type: DataTypes.STRING(100), allowNull: false },
// email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
// password: {type: DataTypes.STRING(255), allowNull:false},
// role: {type:DataTypes.ENUM('admin', 'marketing', 'sales', 'manager'), defaultValue: 'sales'},
// phone: {type: DataTypes.STRING(20)},
// isActive: {type: DataTypes.BOOLEAN, defaultValue: true}
// },{ tableName: 'users' });

// module.exports = User;




const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin','marketing','sales','manager'),
    defaultValue: 'sales'
  },
  phone: {
    type: DataTypes.STRING(20)
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;