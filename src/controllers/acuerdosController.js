import dbAcuerdos from '../db/acuerdos/models/index.cjs';
import dbUsuarios from '../db/usuarios/models/index.cjs';

const { acuerdo, acuerdoHistorial, sequelize } = dbAcuerdos;
const { user } = dbUsuarios;

const obtenerIniciales = (nombres = '', apellidos = '') =>
  `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();

const formatearAcuerdo = (reg) => {
  const comprador = reg.comprador;
  const vendedor = reg.vendedor;
  const esRosaCompradora = comprador?.correo === 'rosa.quispe@aloe.ulima.edu.pe';
  const contraparte = esRosaCompradora ? vendedor : comprador;
  const nombreContraparte = `${contraparte?.nombres || ''} ${contraparte?.apellidos || ''}`.trim();

  let encuentroResumen = 'Sin punto de encuentro definido';
  if (reg.estadoBd === 'propuesta') {
    encuentroResumen = `Propuesta: ${reg.lugar} · ${reg.fecha} · ${reg.hora}`;
  } else if (reg.estadoBd === 'acordado') {
    encuentroResumen = `${reg.lugar} · ${reg.fecha} · ${reg.hora}`;
  } else if (reg.estadoBd === 'entregado') {
    encuentroResumen = `Entregado en ${reg.lugar} · ${reg.fecha}`;
  } else if (reg.estadoBd === 'cancelado') {
    encuentroResumen = `Cancelado: ${reg.motivoCancelacion || 'Acuerdo cancelado'}`;
  }

  return {
    id: reg.codigo,
    titulo: reg.productoTitulo,
    detalle: esRosaCompradora
      ? `compraste a ${nombreContraparte}`
      : `vendes a ${nombreContraparte} · 4.9 ★`,
    imagen: reg.productoImagen,
    encuentro: encuentroResumen,
    precio: Number(reg.precioAcordado).toFixed(2),
    estado_bd: reg.estadoBd,
    estado: reg.estadoTexto,
    mensajePropuesta: reg.mensajePropuesta || 'Coordinemos en este horario.',
    producto: {
      titulo: reg.productoTitulo,
      imagen: reg.productoImagen,
      detalles: reg.productoCategoria,
      precioFinal: Number(reg.precioAcordado).toFixed(2),
      precioOriginal: Number(reg.precioOriginal).toFixed(2),
    },
    encuentroDetalle: {
      lugar: reg.lugar,
      fecha: reg.fecha,
      hora: reg.hora,
      codigo: reg.codigoEntrega,
    },
    usuarios: {
      compradora: {
        iniciales: obtenerIniciales(comprador?.nombres, comprador?.apellidos),
        nombre: `${comprador?.nombres || ''} ${comprador?.apellidos || ''}`.trim(),
        carrera: comprador?.carrera || 'Ing. de Sistemas',
        telefono: comprador?.telefono || '---',
        rating: '4.9',
      },
      vendedora: {
        iniciales: obtenerIniciales(vendedor?.nombres, vendedor?.apellidos),
        nombre: `${vendedor?.nombres || ''} ${vendedor?.apellidos || ''}`.trim(),
        carrera: vendedor?.carrera || 'Ing. de Sistemas',
        telefono: vendedor?.telefono || '---',
        rating: '4.8',
      },
    },
    historial: (reg.historial || []).map((h) => ({
      id: h.id,
      tipoDot: h.tipoDot,
      descripcion: h.descripcion,
      fechaTexto: h.fechaTexto,
      actor: h.actor,
    })),
  };
};

const fechaActualTexto = () => {
  const ahora = new Date();
  const f = ahora.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const h = ahora.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${f} · ${h}`;
};

const generarCodigoEntrega = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const parte = () =>
    Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${parte()}–${parte()}`;
};

export const listarAcuerdos = async (req, res, next) => {
  try {
    const registros = await acuerdo.findAll({
      include: [
        { model: user, as: 'comprador' },
        { model: user, as: 'vendedor' },
        { model: acuerdoHistorial, as: 'historial' },
      ],
      order: [
        ['id', 'DESC'],
        [{ model: acuerdoHistorial, as: 'historial' }, 'id', 'ASC'],
      ],
    });

    res.json({
      status: 'ok',
      data: registros.map(formatearAcuerdo),
    });
  } catch (error) {
    next(error);
  }
};

export const obtenerAcuerdoPorCodigo = async (req, res, next) => {
  try {
    const { codigo } = req.params;
    const reg = await acuerdo.findOne({
      where: { codigo },
      include: [
        { model: user, as: 'comprador' },
        { model: user, as: 'vendedor' },
        { model: acuerdoHistorial, as: 'historial' },
      ],
      order: [[{ model: acuerdoHistorial, as: 'historial' }, 'id', 'ASC']],
    });

    if (!reg) {
      return res.status(404).json({ status: 'error', msg: 'Acuerdo no encontrado' });
    }

    res.json({ status: 'ok', data: formatearAcuerdo(reg) });
  } catch (error) {
    next(error);
  }
};

export const aceptarPropuesta = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { codigo } = req.params;
    const reg = await acuerdo.findOne({ where: { codigo }, transaction: t });

    if (!reg) {
      await t.rollback();
      return res.status(404).json({ status: 'error', msg: 'Acuerdo no encontrado' });
    }

    const codigoEntrega = generarCodigoEntrega();
    await reg.update(
      {
        estadoBd: 'acordado',
        estadoTexto: 'Acordado — pendiente de entrega',
        codigoEntrega,
      },
      { transaction: t }
    );

    await acuerdoHistorial.create(
      {
        acuerdoId: reg.id,
        tipoDot: 'verde',
        descripcion: `Propuesta aceptada: ${reg.lugar} · ${reg.fecha} · ${reg.hora}`,
        fechaTexto: fechaActualTexto(),
        actor: 'Tú',
      },
      { transaction: t }
    );

    await t.commit();
    res.json({ status: 'ok', msg: 'Propuesta aceptada', codigoEntrega });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

export const proponerAlternativa = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { codigo } = req.params;
    const { lugar, fecha, hora, mensaje } = req.body;

    const reg = await acuerdo.findOne({ where: { codigo }, transaction: t });
    if (!reg) {
      await t.rollback();
      return res.status(404).json({ status: 'error', msg: 'Acuerdo no encontrado' });
    }

    await reg.update(
      {
        lugar,
        fecha,
        hora,
        mensajePropuesta: mensaje || null,
        estadoBd: 'esperando',
        estadoTexto: 'Esperando respuesta',
      },
      { transaction: t }
    );

    await acuerdoHistorial.create(
      {
        acuerdoId: reg.id,
        tipoDot: 'azul',
        descripcion: `Propusiste: ${lugar} · ${fecha} · ${hora}`,
        fechaTexto: fechaActualTexto(),
        actor: 'Tú',
      },
      { transaction: t }
    );

    await t.commit();
    res.json({ status: 'ok', msg: 'Alternativa enviada' });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

export const actualizarEstadoAcuerdo = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { codigo } = req.params;
    const { estadoBd, motivoCancelacion, comentarioCancelacion } = req.body;

    const reg = await acuerdo.findOne({ where: { codigo }, transaction: t });
    if (!reg) {
      await t.rollback();
      return res.status(404).json({ status: 'error', msg: 'Acuerdo no encontrado' });
    }

    if (['entregado', 'cancelado'].includes(reg.estadoBd)) {
      await t.rollback();
      return res.status(400).json({ status: 'error', msg: 'El acuerdo ya está cerrado.' });
    }

    if (estadoBd === 'cancelado' && (!motivoCancelacion || !motivoCancelacion.trim())) {
      await t.rollback();
      return res.status(400).json({ status: 'error', msg: 'Debes indicar un motivo de cancelación.' });
    }

    if (estadoBd === 'entregado') {
      await reg.update(
        {
          estadoBd: 'entregado',
          estadoTexto: 'Entregado',
        },
        { transaction: t }
      );

      await acuerdoHistorial.create(
        {
          acuerdoId: reg.id,
          tipoDot: 'verde',
          descripcion: `Entrega confirmada (código ${reg.codigoEntrega})`,
          fechaTexto: fechaActualTexto(),
          actor: 'Ambas partes',
        },
        { transaction: t }
      );
    } else if (estadoBd === 'cancelado') {
      await reg.update(
        {
          estadoBd: 'cancelado',
          estadoTexto: 'Cancelado',
          motivoCancelacion,
          comentarioCancelacion: comentarioCancelacion || null,
        },
        { transaction: t }
      );

      await acuerdoHistorial.create(
        {
          acuerdoId: reg.id,
          tipoDot: 'rojo',
          descripcion: `Acuerdo cancelado: ${motivoCancelacion}`,
          fechaTexto: fechaActualTexto(),
          actor: 'Tú',
        },
        { transaction: t }
      );
    }

    await t.commit();
    res.json({ status: 'ok', msg: 'Estado actualizado correctamente' });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};