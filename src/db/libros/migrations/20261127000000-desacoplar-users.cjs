'use strict';

// Para bases tablon_libros creadas antes de la unificación: quita la FK listings.userId -> users
// y la tabla users local (los usuarios ahora viven en tablon_ulima). En una base nueva no hace nada.
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query('ALTER TABLE "listings" DROP CONSTRAINT IF EXISTS "listings_userId_fkey";');
    await queryInterface.sequelize.query('DROP TABLE IF EXISTS "users";');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      nombre: { type: Sequelize.STRING },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE },
    });
  },
};
