'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class oferta extends Model {
    static associate(models) {
      oferta.belongsTo(models.listing, { foreignKey: 'listingId' });
      oferta.hasMany(models.movimientoOferta, { foreignKey: 'ofertaId', as: 'movimientos', onDelete: 'CASCADE' });
    }
  }
  oferta.init({
    listingId: { type: DataTypes.INTEGER, allowNull: false },
    compradorId: { type: DataTypes.INTEGER, allowNull: false },
    vendedorId: { type: DataTypes.INTEGER, allowNull: false },
    estado: { type: DataTypes.STRING, allowNull: false, defaultValue: 'Enviada' },
    monto: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    montoContraoferta: DataTypes.DECIMAL(10, 2),
    montoAcordado: DataTypes.DECIMAL(10, 2),
    venceEn: { type: DataTypes.DATE, allowNull: false }
  }, {
    sequelize,
    modelName: 'oferta',
    tableName: 'ofertas'
  });
  return oferta;
};
