const path = require('path');

module.exports = {
  'config': path.resolve('src/db/config', 'libros.config.cjs'),
  'models-path': path.resolve('src/db/libros', 'models'),
  'seeders-path': path.resolve('src/db/libros', 'seeders'),
  'migrations-path': path.resolve('src/db/libros', 'migrations')
};