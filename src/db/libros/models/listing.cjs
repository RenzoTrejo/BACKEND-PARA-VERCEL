'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class listing extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // userId referencia a users de la base tablon_ulima (otra BD): no hay FK ni asociación Sequelize
      listing.belongsTo(models.category, { foreignKey: "categoryId" });
      listing.belongsTo(models.course, { foreignKey: "courseId" });
      listing.hasMany(models.photo, { foreignKey: "listingId" });
    }
  }
  listing.init({
    userId: { type: DataTypes.INTEGER, allowNull: false },
    titulo: DataTypes.STRING,
    descripcion: DataTypes.TEXT,
    estadoProducto: DataTypes.STRING,
    estado: DataTypes.STRING,
    precio: DataTypes.DECIMAL,
    aceptaOfertas: DataTypes.BOOLEAN,
    montoMinimo: DataTypes.DECIMAL,
    publicadoEn: DataTypes.DATE,
    vendidoEn: DataTypes.DATE,
  }, {
    sequelize,
    modelName: 'listing',
  });
  return listing;
};