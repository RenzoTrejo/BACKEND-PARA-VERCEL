'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      nombres: {
        allowNull: false,
        type: Sequelize.STRING
      },
      apellidos: {
        allowNull: false,
        type: Sequelize.STRING
      },
      correo: {
        allowNull: false,
        unique: true,
        type: Sequelize.STRING
      },
      contrasena: {
        allowNull: false,
        type: Sequelize.STRING
      },
      carrera: {
        type: Sequelize.STRING
      },
      ciclo: {
        type: Sequelize.STRING
      },
      telefono: {
        type: Sequelize.STRING
      },
      foto: {
        type: Sequelize.TEXT
      },
      puntoEncuentro: {
        type: Sequelize.STRING
      },
      rol: {
        allowNull: false,
        defaultValue: 'usuario',
        type: Sequelize.STRING
      },
      intentosFallidos: {
        allowNull: false,
        defaultValue: 0,
        type: Sequelize.INTEGER
      },
      bloqueadoHasta: {
        type: Sequelize.DATE
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('users');
  }
};

