import { Op } from 'sequelize';
import dbUsuarios from '../db/usuarios/models/index.cjs';
import dbLibros from '../db/libros/models/index.cjs';

const { user, reporte, accionModeracion } = dbUsuarios;
const { listing, category, oferta } = dbLibros;
const ESTADOS_OFERTA = ['Enviada', 'Contraofertada', 'Aceptada', 'Rechazada', 'Vencida'];
const estadosValidos = ['RECIBIDO', 'EN_REVISION', 'ATENDIDO', 'DESESTIMADO'];
const usuarioPlano = (u) => u ? ({ id: u.id, nombres: u.nombres, apellidos: u.apellidos, nombre: `${u.nombres} ${u.apellidos}`, correo: u.correo, carrera: u.carrera, ciclo: u.ciclo, rol: u.rol, bloqueado: Boolean(u.bloqueadoAdmin), motivoBloqueo: u.motivoBloqueoAdmin, createdAt: u.createdAt }) : null;
const codigoReporte = () => `R-${Date.now().toString().slice(-8)}-${Math.floor(Math.random()*90+10)}`;

export async function crearReporte(datos, reportanteId) {
  const { tipo, avisoId, usuarioReportadoId, motivo, descripcion } = datos || {};
  if (!['AVISO', 'USUARIO'].includes(tipo)) throw Object.assign(new Error('El tipo debe ser AVISO o USUARIO.'), { status: 400 });
  if (!motivo || typeof motivo !== 'string' || !motivo.trim()) throw Object.assign(new Error('Indica el motivo del reporte.'), { status: 400 });
  if (!descripcion || typeof descripcion !== 'string' || descripcion.trim().length < 10) throw Object.assign(new Error('La descripción debe tener al menos 10 caracteres.'), { status: 400 });
  if (tipo === 'AVISO') {
    if (!Number.isInteger(Number(avisoId)) || !(await listing.findByPk(avisoId))) throw Object.assign(new Error('El aviso indicado no existe.'), { status: 404 });
  } else {
    if (!Number.isInteger(Number(usuarioReportadoId)) || !(await user.findByPk(usuarioReportadoId))) throw Object.assign(new Error('El usuario indicado no existe.'), { status: 404 });
    if (Number(usuarioReportadoId) === Number(reportanteId)) throw Object.assign(new Error('No puedes reportar tu propia cuenta.'), { status: 400 });
  }
  return reporte.create({ codigo: codigoReporte(), tipo, avisoId: tipo === 'AVISO' ? Number(avisoId) : null, usuarioReportadoId: tipo === 'USUARIO' ? Number(usuarioReportadoId) : null, reportanteId, motivo: motivo.trim(), descripcion: descripcion.trim() });
}

export async function listarReportes({ estado, tipo, busqueda, pagina = 1, limite = 10 }) {
  const where = {};
  if (estado && estado !== 'TODOS') { if (!estadosValidos.includes(estado)) throw Object.assign(new Error('Estado de reporte no válido.'), { status: 400 }); where.estado = estado; }
  if (tipo && tipo !== 'TODOS') where.tipo = tipo;
  if (busqueda) where[Op.or] = [{ codigo: { [Op.iLike]: `%${busqueda}%` } }, { motivo: { [Op.iLike]: `%${busqueda}%` } }, { descripcion: { [Op.iLike]: `%${busqueda}%` } }];
  const page = Math.max(1, Number(pagina) || 1); const size = Math.min(50, Math.max(1, Number(limite) || 10));
  const result = await reporte.findAndCountAll({ where, order: [['createdAt', 'DESC']], limit: size, offset: (page - 1) * size });
  const ids = [...new Set(result.rows.flatMap(r => [r.reportanteId, r.usuarioReportadoId].filter(Boolean)))];
  const usuarios = ids.length ? await user.findAll({ where: { id: ids } }) : [];
  const mapa = new Map(usuarios.map(u => [u.id, usuarioPlano(u)]));
  const avisosIds = result.rows.filter(r => r.avisoId).map(r => r.avisoId);
  const avisos = avisosIds.length ? await listing.findAll({ where: { id: avisosIds }, attributes: ['id', 'titulo', 'estado', 'userId'] }) : [];
  const mapaAvisos = new Map(avisos.map(a => [a.id, a]));
  return { items: result.rows.map(r => ({ ...r.toJSON(), reportante: mapa.get(r.reportanteId), usuarioReportado: mapa.get(r.usuarioReportadoId) || null, aviso: mapaAvisos.get(r.avisoId) || null })), total: result.count, pagina: page, paginas: Math.ceil(result.count / size) };
}

export async function cambiarEstadoReporte(id, estado, resolucion, adminId) {
  if (!estadosValidos.includes(estado)) throw Object.assign(new Error('Estado de reporte no válido.'), { status: 400 });
  const item = await reporte.findByPk(id); if (!item) throw Object.assign(new Error('Reporte no encontrado.'), { status: 404 });
  await item.update({ estado, resolucion: resolucion?.trim() || null, atendidoPorId: ['ATENDIDO', 'DESESTIMADO'].includes(estado) ? adminId : null, fechaAtencion: ['ATENDIDO', 'DESESTIMADO'].includes(estado) ? new Date() : null });
  return item;
}

export async function moderarAviso(id, motivo, adminId) {
  if (!motivo || !motivo.trim()) throw Object.assign(new Error('El motivo del retiro es obligatorio.'), { status: 400 });
  const aviso = await listing.findByPk(id); if (!aviso) throw Object.assign(new Error('Aviso no encontrado.'), { status: 404 });
  await dbUsuarios.sequelize.transaction(async (t) => {
    await accionModeracion.create({ tipo: 'RETIRO_AVISO', avisoId: Number(id), administradorId: adminId, motivo: motivo.trim() }, { transaction: t });
  });
  await aviso.update({ estado: 'Retirado' });
  return aviso;
}

export async function cambiarBloqueoUsuario(id, bloqueado, motivo, adminId) {
  const objetivo = await user.findByPk(id); if (!objetivo) throw Object.assign(new Error('Usuario no encontrado.'), { status: 404 });
  if (objetivo.rol === 'admin') throw Object.assign(new Error('No se puede bloquear o desbloquear una cuenta administradora desde esta operación.'), { status: 400 });
  if (bloqueado && (!motivo || !motivo.trim())) throw Object.assign(new Error('El motivo del bloqueo es obligatorio.'), { status: 400 });
  await dbUsuarios.sequelize.transaction(async (t) => {
    await objetivo.update({ bloqueadoAdmin: Boolean(bloqueado), motivoBloqueoAdmin: bloqueado ? motivo.trim() : null }, { transaction: t });
    await accionModeracion.create({ tipo: bloqueado ? 'BLOQUEO_USUARIO' : 'DESBLOQUEO_USUARIO', usuarioAfectadoId: objetivo.id, administradorId: adminId, motivo: bloqueado ? motivo.trim() : (motivo?.trim() || 'Desbloqueo administrativo') }, { transaction: t });
  });
  return usuarioPlano(objetivo);
}

export async function listarUsuarios({ busqueda, carrera, estado, pagina = 1, limite = 10 }) {
  const where = {};
  if (carrera) where.carrera = carrera;
  if (estado === 'BLOQUEADOS') where.bloqueadoAdmin = true;
  if (estado === 'ACTIVOS') where.bloqueadoAdmin = false;
  if (busqueda) where[Op.or] = [{ nombres: { [Op.iLike]: `%${busqueda}%` } }, { apellidos: { [Op.iLike]: `%${busqueda}%` } }, { correo: { [Op.iLike]: `%${busqueda}%` } }];
  const page = Math.max(1, Number(pagina) || 1); const size = Math.min(50, Math.max(1, Number(limite) || 10));
  const result = await user.findAndCountAll({ where, attributes: { exclude: ['contrasena'] }, order: [['createdAt', 'DESC']], limit: size, offset: (page - 1) * size });
  const items = await Promise.all(result.rows.map(async u => {
    const [reportes, avisos] = await Promise.all([reporte.count({ where: { [Op.or]: [{ usuarioReportadoId: u.id }, { reportanteId: u.id }] } }), listing.count({ where: { userId: u.id } })]);
    return { ...usuarioPlano(u), reportes, avisos };
  }));
  return { items, total: result.count, pagina: page, paginas: Math.ceil(result.count / size) };
}

export async function detalleUsuario(id) {
  const u = await user.findByPk(id, { attributes: { exclude: ['contrasena'] } }); if (!u) throw Object.assign(new Error('Usuario no encontrado.'), { status: 404 });
  const [misReportes, reportesContra, avisos, acciones] = await Promise.all([
    reporte.findAll({ where: { reportanteId: id }, order: [['createdAt', 'DESC']], limit: 10 }),
    reporte.findAll({ where: { usuarioReportadoId: id }, order: [['createdAt', 'DESC']], limit: 10 }),
    listing.findAll({ where: { userId: id }, attributes: ['id', 'titulo', 'estado', 'precio', 'publicadoEn', 'vendidoEn'], order: [['createdAt', 'DESC']], limit: 10 }),
    accionModeracion.findAll({ where: { usuarioAfectadoId: id }, order: [['createdAt', 'DESC']], limit: 10 })
  ]);
  return { usuario: usuarioPlano(u), actividad: { reportesEnviados: misReportes, reportesRecibidos: reportesContra, avisos, accionesModeracion: acciones } };
}

export async function obtenerMetricas({ desde, hasta }) {
  const where = {};
  if (desde || hasta) where.publicadoEn = { ...(desde ? { [Op.gte]: new Date(`${desde}T00:00:00`) } : {}), ...(hasta ? { [Op.lte]: new Date(`${hasta}T23:59:59.999`) } : {}) };
  const avisos = await listing.findAll({ where, attributes: ['id', 'estado', 'categoryId', 'publicadoEn', 'vendidoEn'] });
  const categorias = await category.findAll(); const nombresCategoria = new Map(categorias.map(c => [c.id, c.nombre || `Categoría ${c.id}`]));
  const resumen = new Map();
  for (const a of avisos) { const k = a.categoryId || 'sin-categoria'; const v = resumen.get(k) || { categoria: nombresCategoria.get(a.categoryId) || 'Sin categoría', publicados: 0, vendidos: 0 }; if (a.estado === 'Publicado') v.publicados++; if (a.estado === 'Vendido') v.vendidos++; resumen.set(k, v); }
  const vendidosConFechas = avisos.filter(a => a.estado === 'Vendido' && a.publicadoEn && a.vendidoEn);
  const promedioMs = vendidosConFechas.length ? vendidosConFechas.reduce((s, a) => s + (new Date(a.vendidoEn) - new Date(a.publicadoEn)), 0) / vendidosConFechas.length : null;
  // Ofertas por estado (HU-4): se cuentan las ofertas registradas dentro del mismo rango de fechas
  const whereOfertas = {};
  if (desde || hasta) whereOfertas.createdAt = { ...(desde ? { [Op.gte]: new Date(`${desde}T00:00:00`) } : {}), ...(hasta ? { [Op.lte]: new Date(`${hasta}T23:59:59.999`) } : {}) };
  const listaOfertas = await oferta.findAll({ where: whereOfertas, attributes: ['estado'] });
  const porEstado = ESTADOS_OFERTA.map(e => ({ estado: e, cantidad: listaOfertas.filter(o => o.estado === e).length }));
  const ofertas = { disponible: true, total: listaOfertas.length, porEstado };
  return { porCategoria: [...resumen.values()], totalPublicados: avisos.filter(a => a.estado === 'Publicado').length, totalVendidos: avisos.filter(a => a.estado === 'Vendido').length, tiempoPromedioVentaDias: promedioMs === null ? null : Number((promedioMs / 86400000).toFixed(2)), ventasConFechas: vendidosConFechas.length, ofertasPorEstado: ofertas, rango: { desde: desde || null, hasta: hasta || null } };
}
