import { usuarioPublico } from '../utils/usuarioPublico.js';
import {PUNTOS_ENCUENTRO,contrasenaValida,telefonoValido,fotoValida,textoValido} from '../utils/validaciones.js';

const estaEnLista = (lista, valor) => {
    for (let i = 0; i < lista.length; i++) {
        if (lista[i] === valor) {
            return true;
        }
    }
    return false;
};

export const obtenerPerfil = (req, res) => {
    res.status(200).json( {
        status: 'success',
        data: usuarioPublico(req.usuario)
    } );
};

export const actualizarPerfil = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const nombres = datos.nombres;
    const apellidos = datos.apellidos;
    const telefono = datos.telefono;
    const puntoEncuentro = datos.puntoEncuentro;
    const foto = datos.foto;

    const cambios = {};
    let hayCambios = false;

    if (nombres !== undefined || apellidos !== undefined) {
        let nombresAValidar = req.usuario.nombres;
        if (nombres !== undefined && nombres !== null) {
            nombresAValidar = nombres;
        }

        let apellidosAValidar = req.usuario.apellidos;
        if (apellidos !== undefined && apellidos !== null) {
            apellidosAValidar = apellidos;
        }

        if (!textoValido(nombresAValidar) || !textoValido(apellidosAValidar)) {
            return res.status(400).json( { status: 'error', msg: 'Los nombres y apellidos no pueden quedar vacíos.' } );
        }

        if (nombres !== undefined) {
            cambios.nombres = nombres.trim();
            hayCambios = true;
        }
        if (apellidos !== undefined) {
            cambios.apellidos = apellidos.trim();
            hayCambios = true;
        }
    }

    if (telefono !== undefined) {
        if (typeof telefono !== 'string' || !telefonoValido(telefono)) {
            return res.status(400).json( { status: 'error', msg: 'Ingresa un celular de 9 dígitos que empiece con 9.' } );
        }
        cambios.telefono = telefono;
        hayCambios = true;
    }

    if (puntoEncuentro !== undefined) {
        if (!estaEnLista(PUNTOS_ENCUENTRO, puntoEncuentro)) {
            return res.status(400).json( { status: 'error', msg: 'El punto de encuentro no es válido.' } );
        }
        cambios.puntoEncuentro = puntoEncuentro;
        hayCambios = true;
    }

    if (foto !== undefined) {
        if (!fotoValida(foto)) {
            return res.status(400).json( { status: 'error', msg: 'La fotografía no es válida.' } );
        }
        cambios.foto = foto;
        hayCambios = true;
    }

    if (hayCambios === false) {
        return res.status(400).json( { status: 'error', msg: 'No hay cambios por guardar.' } );
    }

    await req.usuario.update(cambios);

    res.status(200).json( {
        status: 'success',
        data: usuarioPublico(req.usuario)
    } );
};

export const cambiarContrasena = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const actual = datos.actual;
    const nueva = datos.nueva;

    if (!actual || !nueva) {
        return res.status(400).json( { status: 'error', msg: 'Completa los campos de contraseña.' } );
    }

    if (actual !== req.usuario.contrasena) {
        return res.status(400).json( { status: 'error', msg: 'La contraseña actual no es correcta.' } );
    }
    if (!contrasenaValida(nueva)) {
        return res.status(400).json( { status: 'error', msg: 'La nueva contraseña debe tener mínimo 8 caracteres, una mayúscula y un número.' } );
    }
    if (nueva === actual) {
        return res.status(400).json( { status: 'error', msg: 'La nueva contraseña debe ser distinta de la actual.' } );
    }

    await req.usuario.update( { contrasena: nueva } );

    res.status(200).json( {
        status: 'success',
        msg: 'Contraseña actualizada.'
    } );
};