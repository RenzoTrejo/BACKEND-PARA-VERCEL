import * as service from '../services/moderacionService.js';
const responderError = (res, error) => res.status(error.status || 500).json({ status: 'error', msg: error.status ? error.message : 'Ocurrió un error al procesar la solicitud.' });

export const crearReporte = async (req, res) => { try { const data = await service.crearReporte(req.body, req.usuario.id); res.status(201).json({ status: 'success', data }); } catch (e) { responderError(res, e); } };
export const listarReportes = async (req, res) => { try { res.json({ status: 'success', data: await service.listarReportes(req.query) }); } catch (e) { responderError(res, e); } };
export const actualizarReporte = async (req, res) => { try { const data = await service.cambiarEstadoReporte(req.params.id, req.body.estado, req.body.resolucion, req.usuario.id); res.json({ status: 'success', data }); } catch (e) { responderError(res, e); } };
export const retirarAviso = async (req, res) => { try { const data = await service.moderarAviso(req.params.id, req.body.motivo, req.usuario.id); res.json({ status: 'success', msg: 'Aviso retirado y acción registrada.', data }); } catch (e) { responderError(res, e); } };
export const bloquearUsuario = async (req, res) => { try { const data = await service.cambiarBloqueoUsuario(req.params.id, true, req.body.motivo, req.usuario.id); res.json({ status: 'success', msg: 'Usuario bloqueado.', data }); } catch (e) { responderError(res, e); } };
export const desbloquearUsuario = async (req, res) => { try { const data = await service.cambiarBloqueoUsuario(req.params.id, false, req.body.motivo, req.usuario.id); res.json({ status: 'success', msg: 'Usuario desbloqueado.', data }); } catch (e) { responderError(res, e); } };
export const listarUsuarios = async (req, res) => { try { res.json({ status: 'success', data: await service.listarUsuarios(req.query) }); } catch (e) { responderError(res, e); } };
export const detalleUsuario = async (req, res) => { try { res.json({ status: 'success', data: await service.detalleUsuario(req.params.id) }); } catch (e) { responderError(res, e); } };
export const metricas = async (req, res) => { try { res.json({ status: 'success', data: await service.obtenerMetricas(req.query) }); } catch (e) { responderError(res, e); } };
