'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class reporte extends Model {}
  reporte.init({
    codigo: { type: DataTypes.STRING, allowNull: false, unique: true },
    tipo: { type: DataTypes.ENUM('AVISO', 'USUARIO'), allowNull: false },
    avisoId: { type: DataTypes.INTEGER, allowNull: true },
    usuarioReportadoId: { type: DataTypes.INTEGER, allowNull: true },
    reportanteId: { type: DataTypes.INTEGER, allowNull: false },
    motivo: { type: DataTypes.STRING(120), allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: false },
    estado: { type: DataTypes.ENUM('RECIBIDO', 'EN_REVISION', 'ATENDIDO', 'DESESTIMADO'), allowNull: false, defaultValue: 'RECIBIDO' },
    resolucion: { type: DataTypes.TEXT, allowNull: true },
    atendidoPorId: { type: DataTypes.INTEGER, allowNull: true },
    fechaAtencion: { type: DataTypes.DATE, allowNull: true }
  }, { sequelize, modelName: 'reporte', tableName: 'reportes' });
  return reporte;
};
