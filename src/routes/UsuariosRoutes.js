import { Router } from 'express';
import { obtenerPerfil, actualizarPerfil, cambiarContrasena } from '../controllers/UsuariosController.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

//Parte 1 
router.use(verificarToken);

router.get('/perfil', obtenerPerfil);

router.put('/perfil', actualizarPerfil);

router.put('/perfil/contrasena', cambiarContrasena);

export default router;
