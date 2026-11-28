import jwt from 'jsonwebtoken';
import db from '../db/usuarios/models/index.cjs';

export const verificarToken = async (req, res, next) => {
    let cabecera = req.headers.authorization;
    if (!cabecera) {
        cabecera = '';
    }

    const partes = cabecera.split(' ');
    const tipo = partes[0];
    const token = partes[1];

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json( { status: 'error', msg: 'Debes iniciar sesión.' } );
    }

    let datos;
    try {
        datos = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json( { status: 'error', msg: 'Tu sesión venció o no es válida. Inicia sesión de nuevo.' } );
    }

    const usuario = await db.user.findByPk(datos.id);
    if (usuario === null) {
        return res.status(401).json( { status: 'error', msg: 'La cuenta de esta sesión ya no existe.' } );
    }

    if (usuario.bloqueadoAdmin) {
        return res.status(403).json({ status: 'error', msg: 'Tu cuenta fue bloqueada por administración. Contacta con soporte.', motivo: usuario.motivoBloqueoAdmin || null });
    }

    req.usuario = usuario;
    next();
};

export const soloAdmin = (req, res, next) => {
    if (!req.usuario || req.usuario.rol !== 'admin') {
        return res.status(403).json( { status: 'error', msg: 'Tu cuenta no tiene permisos de administrador.' } );
    }
    next();
};