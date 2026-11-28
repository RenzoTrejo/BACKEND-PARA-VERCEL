'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class movimientoOferta extends Model {
    static associate(models) {
      movimientoOferta.belongsTo(models.oferta, { foreignKey: 'ofertaId' });
    }
  }
  movimientoOferta.init({
    ofertaId: { type: DataTypes.INTEGER, allowNull: false },
    autorId: DataTypes.INTEGER,
    tipo: { type: DataTypes.STRING, allowNull: false },
    monto: DataTypes.DECIMAL(10, 2),
    mensaje: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'movimientoOferta',
    tableName: 'movimientos_oferta'
  });
  return movimientoOferta;
};
