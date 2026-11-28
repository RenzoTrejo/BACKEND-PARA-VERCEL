const path = require('path');

module.exports = {
  'config': path.resolve('src/db/config', 'usuarios.config.cjs'),
  'models-path': path.resolve('src/db/usuarios', 'models'),
  'seeders-path': path.resolve('src/db/usuarios', 'seeders'),
  'migrations-path': path.resolve('src/db/usuarios', 'migrations')
};
