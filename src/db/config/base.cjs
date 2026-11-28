const dotenv = require('dotenv');
dotenv.config();

// Datos de conexión compartidos: ambas bases viven en el mismo servidor PostgreSQL
const conexion = (database) => ({
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database,
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
  // Vercel necesita recibir el paquete pg directamente
  dialectModule: require('pg'),
  logging: false,
  // Neon (y la mayoría de bases en la nube) exige conexión cifrada: DB_SSL=true
  ...(process.env.DB_SSL === 'true'
    ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } }
    : {}),
});

module.exports = { conexion };