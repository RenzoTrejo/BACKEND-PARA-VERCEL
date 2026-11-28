import { Router } from 'express';
import { verificarToken, soloAdmin } from '../middlewares/auth.js';
import { crearReporte, listarReportes, actualizarReporte, retirarAviso, bloquearUsuario, desbloquearUsuario, listarUsuarios, detalleUsuario, metricas } from '../controllers/ModeracionController.js';
const router = Router();
// Cualquier usuario autenticado puede reportar; las demás operaciones son exclusivas de administración.
router.post('/reportes', verificarToken, crearReporte);
router.use(verificarToken, soloAdmin);
router.get('/reportes', listarReportes);
router.patch('/reportes/:id', actualizarReporte);
router.post('/avisos/:id/retirar', retirarAviso);
router.post('/usuarios/:id/bloquear', bloquearUsuario);
router.post('/usuarios/:id/desbloquear', desbloquearUsuario);
router.get('/usuarios', listarUsuarios);
router.get('/usuarios/:id', detalleUsuario);
router.get('/metricas', metricas);
export default router;
