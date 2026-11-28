import db from '../db/usuarios/models/index.cjs';
import { enviarCorreoRecuperacion } from '../utils/correo.js';
import { normalizarCorreo, correoValido, contrasenaValida } from '../utils/validaciones.js';

const MINUTOS_VALIDEZ = 30;
const RUTA_RECUPERAR = '/recuperar-contrasena';

const generarCodigo = () => {
    const caracteres = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let codigo = '';

    for (let i = 0; i < 30; i++) {
        const posicion = Math.floor(Math.random() * caracteres.length);
        codigo = codigo + caracteres[posicion];
    }

    return codigo + Date.now().toString(36);
};



const estaVencida = (registro) => {
    if (registro.expira < new Date()) {
        return true;
    }
    return false;
};


export const solicitarRecuperacion = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const correo = normalizarCorreo(datos.correo);

    if (!correoValido(correo)) {
        return res.status(400).json({ status: 'error', msg: 'Ingresa tu correo institucional @aloe.ulima.edu.pe.' });
    }

    const usuario = await db.user.findOne({ where: { correo: correo } });
    if (usuario === null) {
        return res.status(404).json({ status: 'error', msg: 'No encontramos una cuenta confirmada con ese correo.' });
    }

   
    await db.recuperacion.destroy({ where: { usuarioId: usuario.id } });

    const token = generarCodigo();
    const registro = await db.recuperacion.create({
        usuarioId: usuario.id,
        tokenHash: token,
        solicitudId: generarCodigo(),
        expira: new Date(Date.now() + MINUTOS_VALIDEZ * 60 * 1000)
    });

    let urlFrontend = process.env.FRONTEND_URL;
    if (!urlFrontend) {
        urlFrontend = 'http://localhost:5173';
    }
    const enlace = `${urlFrontend}${RUTA_RECUPERAR}?token=${token}`;

    try {
        await enviarCorreoRecuperacion({ correo: usuario.correo, nombre: usuario.nombres, enlace: enlace });
    } catch (err) {
        console.error('No se pudo enviar el correo de recuperación:', err.message);
        await registro.destroy();
        return res.status(502).json({ status: 'error', msg: 'No pudimos enviar el correo. Inténtalo de nuevo en unos minutos.' });
    }

    res.status(201).json({
        status: 'success',
        data: { solicitudId: registro.solicitudId, minutosValidez: MINUTOS_VALIDEZ }
    });
};


export const consultarSolicitud = async (req, res) => {
    const registro = await db.recuperacion.findOne({ where: { solicitudId: req.params.solicitudId } });

    if (registro === null) {
        return res.status(404).json({ status: 'error', msg: 'La solicitud no existe o ya fue utilizada.' });
    }
    if (estaVencida(registro)) {
        return res.status(410).json({ status: 'error', msg: 'Este enlace venció. Solicita uno nuevo.' });
    }

    res.status(200).json({
        status: 'success',
        data: { verificado: registro.verificado }
    });
};


export const validarEnlace = async (req, res) => {
    const registro = await db.recuperacion.findOne({
        where: { tokenHash: req.params.token },
        include: db.user
    });

    if (registro === null) {
        return res.status(404).json({ status: 'error', msg: 'Este enlace no es válido o ya fue utilizado. Solicita uno nuevo.' });
    }
    if (estaVencida(registro)) {
        return res.status(410).json({ status: 'error', msg: 'Este enlace venció. Solicita uno nuevo.' });
    }

    await registro.update({ verificado: true });

    res.status(200).json({
        status: 'success',
        data: { correo: registro.user.correo }
    });
};


export const restablecerContrasena = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const token = datos.token;
    const solicitudId = datos.solicitudId;
    const contrasena = datos.contrasena;

    // Buscar la solicitud por el token del enlace o por el id de la solicitud verificada
    let registro = null;
    if (token) {
        registro = await db.recuperacion.findOne({ where: { tokenHash: token } });
    } else if (solicitudId) {
        registro = await db.recuperacion.findOne({ where: { solicitudId: solicitudId, verificado: true } });
    }

    if (registro === null) {
        return res.status(400).json({ status: 'error', msg: 'El enlace ya no es válido o venció. Solicita uno nuevo desde el inicio de sesión.' });
    }
    if (estaVencida(registro)) {
        return res.status(400).json({ status: 'error', msg: 'El enlace ya no es válido o venció. Solicita uno nuevo desde el inicio de sesión.' });
    }
    if (!contrasenaValida(contrasena)) {
        return res.status(400).json({ status: 'error', msg: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número.' });
    }

    const usuario = await db.user.findByPk(registro.usuarioId);
    if (usuario === null) {
        return res.status(404).json({ status: 'error', msg: 'No encontramos tu cuenta. Vuelve a solicitar el enlace.' });
    }

    await usuario.update({
        contrasena: contrasena,
        intentosFallidos: 0,
        bloqueadoHasta: null
    });

    await registro.destroy();

    res.status(200).json({
        status: 'success',
        msg: 'Contraseña actualizada.'
    });
};