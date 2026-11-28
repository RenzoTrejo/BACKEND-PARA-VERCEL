'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('listings', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      // Sin FK: users vive en la base tablon_ulima y Postgres no permite FK entre bases
    });
    await queryInterface.addColumn('listings', 'categoryId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'categories', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await queryInterface.addColumn('listings', 'courseId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'courses', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
    await queryInterface.addColumn('photos', 'listingId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: { model: 'listings', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('photos', 'listingId');
    await queryInterface.removeColumn('listings', 'courseId');
    await queryInterface.removeColumn('listings', 'categoryId');
    await queryInterface.removeColumn('listings', 'userId');
  },
};