'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class recuperacion extends Model {
    static associate(models) {
      recuperacion.belongsTo(models.user, { foreignKey: 'usuarioId' });
    }
  }
  recuperacion.init({
    usuarioId: { type: DataTypes.INTEGER, allowNull: false },
    tokenHash: { type: DataTypes.STRING, allowNull: false, unique: true },
    solicitudId: { type: DataTypes.STRING, allowNull: false, unique: true },
    expira: { type: DataTypes.DATE, allowNull: false },
    verificado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
  }, {
    sequelize,
    modelName: 'recuperacion',
    tableName: 'recuperaciones',
  });
  return recuperacion;
};
