'use strict';

const fs = require('fs');
const path = require('path');
const basename = path.basename(__filename);
const dbUsuarios = require('../../usuarios/models/index.cjs');

const { sequelize, Sequelize } = dbUsuarios;
const db = {};

fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-4) === '.cjs' &&
      file.indexOf('.test.cjs') === -1
    );
  })
  .forEach((file) => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

const modelosDisponibles = { ...dbUsuarios, ...db };

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(modelosDisponibles);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;