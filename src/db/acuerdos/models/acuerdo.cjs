'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class acuerdo extends Model {
    static associate(models) {
      acuerdo.belongsTo(models.user, { as: 'comprador', foreignKey: 'compradorId' });
      acuerdo.belongsTo(models.user, { as: 'vendedor', foreignKey: 'vendedorId' });
      acuerdo.hasMany(models.acuerdoHistorial, {
        as: 'historial',
        foreignKey: 'acuerdoId',
        onDelete: 'CASCADE',
      });
    }
  }

  acuerdo.init(
    {
      codigo: { type: DataTypes.STRING(15), allowNull: false, unique: true },
      compradorId: { type: DataTypes.INTEGER, allowNull: false },
      vendedorId: { type: DataTypes.INTEGER, allowNull: false },
      productoTitulo: { type: DataTypes.STRING, allowNull: false },
      productoCategoria: { type: DataTypes.STRING, allowNull: false },
      productoImagen: { type: DataTypes.STRING, allowNull: false },
      precioOriginal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      precioAcordado: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      lugar: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Por definir' },
      fecha: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Por definir' },
      hora: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Por definir' },
      mensajePropuesta: { type: DataTypes.TEXT, allowNull: true },
      codigoEntrega: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '---' },
      estadoBd: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'esperando',
      },
      estadoTexto: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'Esperando respuesta',
      },
      motivoCancelacion: { type: DataTypes.STRING(255), allowNull: true },
      comentarioCancelacion: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      sequelize,
      modelName: 'acuerdo',
      tableName: 'acuerdos',
    }
  );

  return acuerdo;
};