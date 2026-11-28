'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class user extends Model {
    static associate(models) {
      // Un usuario puede tener varias solicitudes de recuperación de contraseña
      user.hasMany(models.recuperacion, { foreignKey: 'usuarioId', onDelete: 'CASCADE' });
    }
  }
  user.init({
    nombres: { type: DataTypes.STRING, allowNull: false },
    apellidos: { type: DataTypes.STRING, allowNull: false },
    correo: { type: DataTypes.STRING, allowNull: false, unique: true },
    contrasena: { type: DataTypes.STRING, allowNull: false },
    carrera: DataTypes.STRING,
    ciclo: DataTypes.STRING,
    telefono: DataTypes.STRING,
    foto: DataTypes.TEXT,
    puntoEncuentro: DataTypes.STRING,
    rol: { type: DataTypes.STRING, allowNull: false, defaultValue: 'usuario' },
    intentosFallidos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    bloqueadoHasta: DataTypes.DATE,
    bloqueadoAdmin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    motivoBloqueoAdmin: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'user',
  });
  return user;
};
