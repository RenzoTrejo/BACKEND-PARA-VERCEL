'use strict';
const crypto = require('crypto');


const vendedores = [
  {
    "nombres": "Rosa María",
    "apellidos": "Quispe Ríos",
    "correo": "rosa.quispe@prueba.com",
    "carrera": "Administración",
    "ciclo": "cuarto ciclo",
    "desde": "2026-03-01T12:00:00Z"
  },
  {
    "nombres": "Iván",
    "apellidos": "Palomino Rojas",
    "correo": "ivan.palomino@prueba.com",
    "carrera": "Ingeniería Industrial",
    "ciclo": "sexto ciclo",
    "desde": "2026-03-01T12:00:00Z"
  },
  {
    "nombres": "Paola",
    "apellidos": "Zegarra Ibáñez",
    "correo": "paola.zegarra@prueba.com",
    "carrera": "Ingeniería Civil",
    "ciclo": "quinto ciclo",
    "desde": "2026-04-01T12:00:00Z"
  },
  {
    "nombres": "Renzo",
    "apellidos": "Cárdenas Vílchez",
    "correo": "renzo.cardenas@prueba.com",
    "carrera": "Contabilidad",
    "ciclo": "tercer ciclo",
    "desde": "2026-05-01T12:00:00Z"
  },
  {
    "nombres": "Marco Antonio",
    "apellidos": "Loayza Pinto",
    "correo": "marco.loayza@prueba.com",
    "carrera": "Ingeniería Química",
    "ciclo": "séptimo ciclo",
    "desde": "2026-03-01T12:00:00Z"
  },
  {
    "nombres": "Carla",
    "apellidos": "Huamaní Bravo",
    "correo": "carla.huamani@prueba.com",
    "carrera": "Ingeniería de Sistemas",
    "ciclo": "cuarto ciclo",
    "desde": "2026-04-01T12:00:00Z"
  }
];

const correos = vendedores.map(v => v.correo);

module.exports = {
  async up(queryInterface) {
    const sq = queryInterface.sequelize;
    for (const v of vendedores) {
      const [existe] = await sq.query('SELECT id FROM users WHERE correo = :correo', { replacements: { correo: v.correo } });
      if (existe.length > 0) continue;

      const registro = new Date(v.desde);
      await queryInterface.bulkInsert('users', [{
        nombres: v.nombres,
        apellidos: v.apellidos,
        correo: v.correo,
        contrasena: 'x' + crypto.randomBytes(24).toString('hex'),
        carrera: v.carrera,
        ciclo: v.ciclo,
        rol: 'usuario',
        intentosFallidos: 0,
        createdAt: registro,
        updatedAt: registro
      }], {});
    }
  },

  async down(queryInterface) {
    const { Op } = require('sequelize');
    await queryInterface.bulkDelete('users', { correo: { [Op.in]: correos } }, {});
  }
};
