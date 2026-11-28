import { Router } from 'express';
import db from '../db/libros/models/index.cjs';

import authRouter from './AuthRoutes.js';
import usuariosRouter from './UsuariosRoutes.js';
import listingsRouter from './ListingsRoutes.js';
import acuerdosRouter from './AcuerdosRoutes.js';
import catalogoRouter from './CatalogoRoutes.js';
import ofertasRouter from './OfertasRoutes.js';
import moderacionRouter from './ModeracionRoutes.js';

const { category, course } = db;
const mainRouter = Router();

mainRouter.get('/', (req, res) => res.json({ msg: 'API Tablón ULima funcionando' }));

// --- Base tablon_ulima ---
mainRouter.use('/auth', authRouter);
mainRouter.use('/usuarios', usuariosRouter);
mainRouter.use('/acuerdos', acuerdosRouter);
mainRouter.use('/moderacion', moderacionRouter);

// --- Base tablon_libros ---
mainRouter.get('/categories', async (req, res) => res.json(await category.findAll()));
mainRouter.get('/courses', async (req, res) => res.json(await course.findAll()));
mainRouter.use('/listings', listingsRouter);
mainRouter.use('/catalogo', catalogoRouter);
mainRouter.use('/ofertas', ofertasRouter);

export default mainRouter;
