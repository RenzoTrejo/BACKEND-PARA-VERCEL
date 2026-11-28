'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('acuerdos', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      codigo: {
        type: Sequelize.STRING(15),
        allowNull: false,
        unique: true,
      },
      compradorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      vendedorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      productoTitulo: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      productoCategoria: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      productoImagen: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      precioOriginal: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      precioAcordado: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      lugar: {
        type: Sequelize.STRING(100),
        allowNull: false,
        defaultValue: 'Por definir',
      },
      fecha: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: 'Por definir',
      },
      hora: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: 'Por definir',
      },
      mensajePropuesta: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      codigoEntrega: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: '---',
      },
      estadoBd: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: 'esperando',
      },
      estadoTexto: {
        type: Sequelize.STRING(100),
        allowNull: false,
        defaultValue: 'Esperando respuesta',
      },
      motivoCancelacion: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      comentarioCancelacion: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.createTable('acuerdo_historiales', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      acuerdoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'acuerdos', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      tipoDot: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'azul',
      },
      descripcion: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      fechaTexto: {
        type: Sequelize.STRING(60),
        allowNull: false,
      },
      actor: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('acuerdo_historiales');
    await queryInterface.dropTable('acuerdos');
  },
};