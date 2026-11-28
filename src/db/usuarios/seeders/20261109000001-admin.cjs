'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('users', [
      {
        nombres: 'Juan',
        apellidos: 'Pérez',
        correo: '202435464@aloe.ulima.edu.pe',
        contrasena: 'Bobby15**',
        rol: 'admin',
        intentosFallidos: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', { correo: '202435464@aloe.ulima.edu.pe' }, {});
  }
};