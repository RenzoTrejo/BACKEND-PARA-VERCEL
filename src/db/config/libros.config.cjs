// Base de datos 2: tablon_libros  (categories, courses, listings, photos)
const { conexion } = require('./base.cjs');

const cfg = conexion(process.env.DB_LIBROS_NAME || 'tablon_libros');

module.exports = { development: cfg, test: cfg, production: cfg };
