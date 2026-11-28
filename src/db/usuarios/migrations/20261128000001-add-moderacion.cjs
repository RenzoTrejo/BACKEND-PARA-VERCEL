
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {

    // 1. Agregar campos de bloqueo administrativo a users
    await queryInterface.addColumn('users', 'bloqueadoAdmin', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    });

    await queryInterface.addColumn('users', 'motivoBloqueoAdmin', {
      type: Sequelize.TEXT,
      allowNull: true
    });

    // 2. Crear tabla de reportes
    await queryInterface.createTable('reportes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      codigo: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      tipo: {
        type: Sequelize.ENUM('AVISO', 'USUARIO'),
        allowNull: false
      },
      avisoId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      reporteId: {
      type: Sequelize.INTEGER,
      allowNull: true
      },
      usuarioReportadoId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      reportanteId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      motivo: {
        type: Sequelize.STRING(120),
        allowNull: false
      },
      descripcion: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      estado: {
        type: Sequelize.ENUM(
          'RECIBIDO',
          'EN_REVISION',
          'ATENDIDO',
          'DESESTIMADO'
        ),
        allowNull: false,
        defaultValue: 'RECIBIDO'
      },
      resolucion: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      atendidoPorId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      fechaAtencion: {
        type: Sequelize.DATE,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // 3. Crear tabla de acciones de moderación
    await queryInterface.createTable('acciones_moderacion', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      tipo: {
        type: Sequelize.ENUM(
          'RETIRO_AVISO',
          'BLOQUEO_USUARIO',
          'DESBLOQUEO_USUARIO'
        ),
        allowNull: false
      },
      avisoId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      usuarioAfectadoId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      administradorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },
      motivo: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },

  async down(queryInterface) {
    // Eliminar primero las tablas creadas
    await queryInterface.dropTable('acciones_moderacion');
    await queryInterface.dropTable('reportes');

    // Retirar los campos agregados a users
    await queryInterface.removeColumn('users', 'motivoBloqueoAdmin');
    await queryInterface.removeColumn('users', 'bloqueadoAdmin');
  }
};
