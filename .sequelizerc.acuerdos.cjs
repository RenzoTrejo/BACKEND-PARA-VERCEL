const path = require('path');

module.exports = {
  'config': path.resolve('src/db/config', 'usuarios.config.cjs'), // <-- deja el mismo archivo que tenga .sequelizerc.usuarios.cjs
  'models-path': path.resolve('src/db/acuerdos', 'models'),
  'seeders-path': path.resolve('src/db/acuerdos', 'seeders'),
  'migrations-path': path.resolve('src/db/acuerdos', 'migrations'),
};