'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class accionModeracion extends Model {}
  accionModeracion.init({
    tipo: { type: DataTypes.ENUM('RETIRO_AVISO', 'BLOQUEO_USUARIO', 'DESBLOQUEO_USUARIO'), allowNull: false },
    avisoId: { type: DataTypes.INTEGER, allowNull: true },
    usuarioAfectadoId: { type: DataTypes.INTEGER, allowNull: true },
    administradorId: { type: DataTypes.INTEGER, allowNull: false },
    motivo: { type: DataTypes.TEXT, allowNull: false }
  }, { sequelize, modelName: 'accionModeracion', tableName: 'acciones_moderacion' });
  return accionModeracion;
};
