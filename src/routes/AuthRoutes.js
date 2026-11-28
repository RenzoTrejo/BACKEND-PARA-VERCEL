import { Router } from 'express';
import { registrar, iniciarSesion, verificarAdmin } from '../controllers/AuthController.js';
import {solicitarRecuperacion, consultarSolicitud, validarEnlace, restablecerContrasena} from '../controllers/RecuperacionController.js';
import { verificarToken, soloAdmin } from '../middlewares/auth.js';

const router = Router();

// Parte 1_2: crear cuenta
router.post('/registro', registrar);

// Parte 1_1: iniciar sesión
router.post('/login', iniciarSesion);

// RutaAdmin: confirma que la sesión pertenece a un administrador
router.get('/admin', verificarToken, soloAdmin, verificarAdmin);

// Parte 1_3: recuperación de contraseña
router.post('/recuperar', solicitarRecuperacion);
router.get('/recuperar/solicitud/:solicitudId', consultarSolicitud);
router.get('/recuperar/:token', validarEnlace);
router.post('/recuperar/restablecer', restablecerContrasena);

export default router;
