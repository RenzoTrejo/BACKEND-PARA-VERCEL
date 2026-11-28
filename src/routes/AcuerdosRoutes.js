import { Router } from 'express';
import {
  listarAcuerdos,
  obtenerAcuerdoPorCodigo,
  aceptarPropuesta,
  proponerAlternativa,
  actualizarEstadoAcuerdo,
} from '../controllers/acuerdosController.js';

const acuerdosRouter = Router();

acuerdosRouter.get('/', listarAcuerdos);
acuerdosRouter.get('/:codigo', obtenerAcuerdoPorCodigo);
acuerdosRouter.patch('/:codigo/aceptar-propuesta', aceptarPropuesta);
acuerdosRouter.patch('/:codigo/proponer', proponerAlternativa);
acuerdosRouter.patch('/:codigo/estado', actualizarEstadoAcuerdo);

export default acuerdosRouter;