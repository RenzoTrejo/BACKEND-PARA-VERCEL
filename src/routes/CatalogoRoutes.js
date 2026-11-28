import { Router } from 'express';
import { listarCatalogo } from '../controllers/CatalogoController.js';

const router = Router();


router.get('/', listarCatalogo);

export default router;
