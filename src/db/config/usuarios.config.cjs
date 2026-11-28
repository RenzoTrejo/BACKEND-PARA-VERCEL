// Base de datos 1: tablon_ulima  (users, recuperaciones)
const { conexion } = require('./base.cjs');

const cfg = conexion(process.env.DB_USUARIOS_NAME || 'tablon_ulima');

module.exports = { development: cfg, test: cfg, production: cfg };
