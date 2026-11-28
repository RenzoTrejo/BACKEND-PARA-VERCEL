'use strict';
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('categories', [
      { nombre: 'Libros de texto', createdAt: now, updatedAt: now },
      { nombre: 'Calculadoras', createdAt: now, updatedAt: now },
      { nombre: 'Instrumentos de dibujo', createdAt: now, updatedAt: now },
      { nombre: 'Apuntes y guías', createdAt: now, updatedAt: now },
      { nombre: 'Uniformes y mandiles', createdAt: now, updatedAt: now },
    ]);
    await queryInterface.bulkInsert('courses', [
      { nombre: 'Cálculo I', createdAt: now, updatedAt: now },
      { nombre: 'Física II', createdAt: now, updatedAt: now },
      { nombre: 'Dibujo Técnico', createdAt: now, updatedAt: now },
      { nombre: 'Contabilidad General', createdAt: now, updatedAt: now },
      { nombre: 'Química General', createdAt: now, updatedAt: now },
      { nombre: 'Estadística Aplicada', createdAt: now, updatedAt: now },
    ]);
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('courses', null, {});
    await queryInterface.bulkDelete('categories', null, {});
  },
};