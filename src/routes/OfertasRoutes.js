import { Router } from 'express';
import {
    obtenerResumen,
    listarRecibidas,
    listarEnviadas,
    obtenerOfertaActiva,
    obtenerHilo
} from '../controllers/OfertasController.js';
import {
    crearOferta,
    contraofertar,
    aceptarOferta,
    rechazarOferta,
    retirarOferta
} from '../controllers/NegociacionController.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

router.use(verificarToken);

router.get('/resumen', obtenerResumen);
router.get('/recibidas', listarRecibidas);
router.get('/enviadas', listarEnviadas);
router.get('/activa/:avisoId', obtenerOfertaActiva);
router.get('/:id', obtenerHilo);

router.post('/', crearOferta);
router.post('/:id/contraoferta', contraofertar);
router.post('/:id/aceptar', aceptarOferta);
router.post('/:id/rechazar', rechazarOferta);
router.delete('/:id', retirarOferta);

export default router;
