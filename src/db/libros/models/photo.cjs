'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class photo extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      photo.belongsTo(models.listing, { foreignKey: "listingId" });
    }
  }
  photo.init({
    url: DataTypes.STRING,
    orden: DataTypes.INTEGER,
    esPrincipal: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'photo',
  });
  return photo;
};