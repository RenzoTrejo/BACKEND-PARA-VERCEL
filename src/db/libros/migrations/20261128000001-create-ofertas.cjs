'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ofertas', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      listingId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: { model: 'listings', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      compradorId: { allowNull: false, type: Sequelize.INTEGER },
      vendedorId: { allowNull: false, type: Sequelize.INTEGER },
      estado: { allowNull: false, defaultValue: 'Enviada', type: Sequelize.STRING },
      monto: { allowNull: false, type: Sequelize.DECIMAL(10, 2) },
      montoContraoferta: { type: Sequelize.DECIMAL(10, 2) },
      montoAcordado: { type: Sequelize.DECIMAL(10, 2) },
      venceEn: { allowNull: false, type: Sequelize.DATE },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });

    await queryInterface.createTable('movimientos_oferta', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      ofertaId: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: { model: 'ofertas', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      autorId: { type: Sequelize.INTEGER },
      tipo: { allowNull: false, type: Sequelize.STRING },
      monto: { type: Sequelize.DECIMAL(10, 2) },
      mensaje: { type: Sequelize.TEXT },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });

    await queryInterface.addIndex('ofertas', ['compradorId']);
    await queryInterface.addIndex('ofertas', ['vendedorId']);
    await queryInterface.addIndex('ofertas', ['listingId']);
    await queryInterface.addIndex('movimientos_oferta', ['ofertaId']);

    await queryInterface.sequelize.query(
      `CREATE UNIQUE INDEX "ofertas_una_activa_por_comprador"
       ON "ofertas" ("listingId", "compradorId")
       WHERE "estado" IN ('Enviada', 'Contraofertada');`
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('movimientos_oferta');
    await queryInterface.dropTable('ofertas');
  }
};
