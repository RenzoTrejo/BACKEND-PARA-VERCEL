'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class acuerdoHistorial extends Model {
    static associate(models) {
      acuerdoHistorial.belongsTo(models.acuerdo, { foreignKey: 'acuerdoId' });
    }
  }

  acuerdoHistorial.init(
    {
      acuerdoId: { type: DataTypes.INTEGER, allowNull: false },
      tipoDot: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'azul' },
      descripcion: { type: DataTypes.STRING(255), allowNull: false },
      fechaTexto: { type: DataTypes.STRING(60), allowNull: false },
      actor: { type: DataTypes.STRING(100), allowNull: false },
    },
    {
      sequelize,
      modelName: 'acuerdoHistorial',
      tableName: 'acuerdo_historiales',
    }
  );

  return acuerdoHistorial;
};