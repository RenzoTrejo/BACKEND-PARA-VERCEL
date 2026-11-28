import jwt from 'jsonwebtoken';
import db from '../db/usuarios/models/index.cjs';
import { usuarioPublico } from '../utils/usuarioPublico.js';
import {
    CARRERAS_ULIMA,
    CICLOS_ULIMA,
    normalizarCorreo,
    correoValido,
    contrasenaValida,
    textoValido
} from '../utils/validaciones.js';

const INTENTOS_MAXIMOS = 3;
const SEGUNDOS_BLOQUEO = 30;

const estaEnLista = (lista, valor) => {
    for (let i = 0; i < lista.length; i++) {
        if (lista[i] === valor) {
            return true;
        }
    }
    return false;
};

const generarToken = (usuario, recordarme) => {
    let duracion = process.env.JWT_EXPIRA;
    if (!duracion) {
        duracion = '8h';
    }

    if (recordarme === true) {
        duracion = process.env.JWT_EXPIRA_RECORDARME;
        if (!duracion) {
            duracion = '7d';
        }
    }

    return jwt.sign(
        { id: usuario.id, rol: usuario.rol },
        process.env.JWT_SECRET,
        { expiresIn: duracion }
    );
};

export const registrar = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const { nombres, apellidos, correo, contrasena, carrera, ciclo } = datos;
    const correoNuevo = normalizarCorreo(correo);


    const errores = {
        nombres: false,
        apellidos: false,
        correo: false,
        contrasena: false,
        carrera: false,
        ciclo: false
    };
    let hayErrores = false;

    if (!textoValido(nombres)) {
        errores.nombres = true;
        hayErrores = true;
    }
    if (!textoValido(apellidos)) {
        errores.apellidos = true;
        hayErrores = true;
    }
    if (!correoValido(correoNuevo)) {
        errores.correo = true;
        hayErrores = true;
    }
    if (!contrasenaValida(contrasena)) {
        errores.contrasena = true;
        hayErrores = true;
    }
    if (!estaEnLista(CARRERAS_ULIMA, carrera)) {
        errores.carrera = true;
        hayErrores = true;
    }
    if (!estaEnLista(CICLOS_ULIMA, ciclo)) {
        errores.ciclo = true;
        hayErrores = true;
    }

    if (hayErrores) {
        return res.status(400).json({
            status: 'error',
            msg: 'Revisa los campos marcados.',
            errores
        });
    }

    const existe = await db.user.findOne({ where: { correo: correoNuevo } });
    if (existe !== null) {
        return res.status(409).json({
            status: 'error',
            msg: 'Este correo institucional ya se encuentra registrado.',
            errores: { correo: true }
        });
    }

    const nuevoUsuario = await db.user.create({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        correo: correoNuevo,
        contrasena,
        carrera,
        ciclo,
        rol: 'usuario'
    });

    res.status(201).json({
        status: 'success',
        data: usuarioPublico(nuevoUsuario)
    });
};

export const iniciarSesion = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const { correo, contrasena, recordarme } = datos;
    const correoLimpio = normalizarCorreo(correo);

    if (correoLimpio === '' || typeof contrasena !== 'string' || contrasena === '') {
        return res.status(400).json({ status: 'error', msg: 'Ingresa tu correo y tu contraseña.' });
    }

    const usuario = await db.user.findOne({ where: { correo: correoLimpio } });

    
    if (usuario !== null) {
        // Bloqueo administrativo (Parte 7)
        if (usuario.bloqueadoAdmin === true) {
            return res.status(423).json({
                status: 'error',
                msg: 'Tu cuenta ha sido bloqueada por un administrador.',
                motivo: usuario.motivoBloqueoAdmin
            });
        }

        if (usuario.bloqueadoHasta !== null && usuario.bloqueadoHasta > new Date()) {
            const segundosBloqueo = Math.ceil((usuario.bloqueadoHasta - new Date()) / 1000);
            return res.status(423).json({
                status: 'error',
                msg: 'Demasiados intentos fallidos. Cuenta bloqueada temporalmente.',
                segundosBloqueo
            });
        }
    }

  
    let contrasenaCorrecta = false;
    if (usuario !== null) {
        if (contrasena === usuario.contrasena) {
            contrasenaCorrecta = true;
        }
    }

    if (!contrasenaCorrecta) {
  
        if (usuario === null) {
            return res.status(401).json({
                status: 'error',
                msg: 'El correo o la contraseña no coinciden.',
                intentosRestantes: null
            });
        }

        const intentos = usuario.intentosFallidos + 1;

    
        if (intentos >= INTENTOS_MAXIMOS) {
            await usuario.update({
                intentosFallidos: 0,
                bloqueadoHasta: new Date(Date.now() + SEGUNDOS_BLOQUEO * 1000)
            });
            return res.status(423).json({
                status: 'error',
                msg: 'Demasiados intentos fallidos. Cuenta bloqueada temporalmente.',
                segundosBloqueo: SEGUNDOS_BLOQUEO
            });
        }

        await usuario.update({ intentosFallidos: intentos });
        return res.status(401).json({
            status: 'error',
            msg: 'El correo o la contraseña no coinciden.',
            intentosRestantes: INTENTOS_MAXIMOS - intentos
        });
    }

    await usuario.update({ intentosFallidos: 0, bloqueadoHasta: null });

    res.status(200).json({
        status: 'success',
        data: {
            token: generarToken(usuario, recordarme),
            usuario: usuarioPublico(usuario)
        }
    });
};

export const verificarAdmin = (req, res) => {
    res.status(200).json({
        status: 'success',
        data: { esAdmin: true, usuario: usuarioPublico(req.usuario) }
    });
};