import { Op } from 'sequelize';
import dbLibros from '../db/libros/models/index.cjs';
import dbUsuarios from '../db/usuarios/models/index.cjs';
import { obtenerReputaciones } from '../services/integraciones.js';
import { ESTADOS_ACTIVOS, ESTADOS_VISIBLES, vencerOfertas } from '../services/OfertasService.js';
import {
    estaEnLista,
    sinRepetidos,
    aNumero,
    fechaCorta,
    iniciales,
    portada,
    rangoDeOferta,
    normalizarEstado,
    resumenOferta
} from '../utils/ofertas.js';

const { oferta, movimientoOferta, listing, photo } = dbLibros;

const buscarUsuarios = async (ids) => {
    const usuarios = {};
    const unicos = sinRepetidos(ids);
    if (unicos.length === 0) {
        return usuarios;
    }

    const filas = await dbUsuarios.user.findAll({
        where: { id: unicos },
        attributes: ['id', 'nombres', 'apellidos', 'carrera', 'ciclo']
    });
    const reputaciones = await obtenerReputaciones(unicos);

    for (let i = 0; i < filas.length; i++) {
        const u = filas[i];
        let reputacion = null;
        let acuerdos = null;
        if (reputaciones[u.id]) {
            reputacion = aNumero(reputaciones[u.id].promedio);
            acuerdos = reputaciones[u.id].acuerdos;
        }
        usuarios[u.id] = {
            id: u.id,
            nombre: u.nombres + ' ' + u.apellidos,
            iniciales: iniciales(u),
            carrera: u.carrera,
            ciclo: u.ciclo,
            reputacion,
            acuerdos
        };
    }
    return usuarios;
};

const datosUsuario = (usuarios, id) => {
    if (usuarios[id]) {
        return usuarios[id];
    }
    return { id, nombre: 'Usuario eliminado', iniciales: '?', carrera: null, ciclo: null, reputacion: null, acuerdos: null };
};

const buscarAviso = (avisos, id) => {
    for (let i = 0; i < avisos.length; i++) {
        if (avisos[i].id === id) {
            return avisos[i];
        }
    }
    return null;
};

const mensajesDelComprador = async (ofertas) => {
    const mensajes = {};
    if (ofertas.length === 0) {
        return mensajes;
    }

    const compradores = {};
    const ids = [];
    for (let i = 0; i < ofertas.length; i++) {
        compradores[ofertas[i].id] = ofertas[i].compradorId;
        ids.push(ofertas[i].id);
    }

    const movimientos = await movimientoOferta.findAll({
        where: { ofertaId: ids, tipo: ['oferta', 'contraoferta'] },
        order: [['createdAt', 'ASC'], ['id', 'ASC']]
    });
    for (let i = 0; i < movimientos.length; i++) {
        const m = movimientos[i];
        if (m.mensaje && m.autorId === compradores[m.ofertaId]) {
            mensajes[m.ofertaId] = m.mensaje;
        }
    }
    return mensajes;
};

const calcularAcciones = (o, rol, aviso) => {
    let avisoPublicado = false;
    if (aviso !== null && aviso.estado === 'Publicado') {
        avisoPublicado = true;
    }
    const activa = estaEnLista(ESTADOS_ACTIVOS, o.estado) && avisoPublicado;

    if (rol === 'vendedor') {
        let limite = null;
        if (aviso !== null) {
            limite = { desde: Number(o.monto), hasta: Number(aviso.precio) };
        }
        return {
            puedeAceptar: activa,
            montoAceptar: Number(o.monto),
            puedeContraofertar: activa,
            puedeRechazar: activa,
            puedeRetirar: false,
            limiteContraoferta: limite
        };
    }

    const puedeResponder = activa && o.estado === 'Contraofertada';
    let limite = null;
    if (puedeResponder) {
        limite = { desde: Number(o.monto), hasta: Number(o.montoContraoferta) };
    }
    return {
        puedeAceptar: puedeResponder,
        montoAceptar: aNumero(o.montoContraoferta),
        puedeContraofertar: puedeResponder,
        puedeRechazar: puedeResponder,
        puedeRetirar: activa && o.estado === 'Enviada',
        limiteContraoferta: limite
    };
};

const contarPorEstado = (ofertas) => {
    const conteo = { Todas: ofertas.length };
    for (let i = 0; i < ESTADOS_VISIBLES.length; i++) {
        conteo[ESTADOS_VISIBLES[i]] = 0;
    }
    for (let i = 0; i < ofertas.length; i++) {
        conteo[ofertas[i].estado] = conteo[ofertas[i].estado] + 1;
    }
    return conteo;
};


export const listarRecibidas = async (req, res) => {
    const filtro = normalizarEstado(req.query.estado);
    if (!filtro.valido) {
        return res.status(400).json({ status: 'error', msg: 'El filtro de estado no es válido.' });
    }

    await vencerOfertas();

    const todas = await oferta.findAll({
        where: { vendedorId: req.usuario.id, estado: { [Op.in]: ESTADOS_VISIBLES } },
        order: [['createdAt', 'DESC'], ['id', 'DESC']]
    });
    if (todas.length === 0) {
        return res.status(200).json({ status: 'success', data: [] });
    }

    const idsAvisos = sinRepetidos(todas.map((o) => o.listingId));
    const avisos = await listing.findAll({ where: { id: idsAvisos }, include: [photo] });
    const usuarios = await buscarUsuarios(todas.map((o) => o.compradorId));
    const mensajes = await mensajesDelComprador(todas);

    const grupos = [];
    for (let i = 0; i < idsAvisos.length; i++) {
        const aviso = buscarAviso(avisos, idsAvisos[i]);
        if (aviso === null) {
            continue;
        }

        const deAviso = [];
        const activas = [];
        for (let j = 0; j < todas.length; j++) {
            if (todas[j].listingId === aviso.id) {
                deAviso.push(todas[j]);
                if (estaEnLista(ESTADOS_ACTIVOS, todas[j].estado)) {
                    activas.push(todas[j]);
                }
            }
        }

        let candidatas = activas;
        if (activas.length === 0) {
            candidatas = [];
            for (let j = 0; j < deAviso.length; j++) {
                if (deAviso[j].estado === 'Aceptada') {
                    candidatas.push(deAviso[j]);
                }
            }
        }
        let mejor = null;
        let mejorMonto = 0;
        for (let j = 0; j < candidatas.length; j++) {
            let valor = Number(candidatas[j].monto);
            if (candidatas[j].montoAcordado !== null) {
                valor = Number(candidatas[j].montoAcordado);
            }
            if (mejor === null || valor > mejorMonto) {
                mejor = candidatas[j];
                mejorMonto = valor;
            }
        }

        deAviso.sort((a, b) => {
            const pesoA = estaEnLista(ESTADOS_ACTIVOS, a.estado) ? 0 : 1;
            const pesoB = estaEnLista(ESTADOS_ACTIVOS, b.estado) ? 0 : 1;
            if (pesoA !== pesoB) {
                return pesoA - pesoB;
            }
            if (Number(a.monto) !== Number(b.monto)) {
                return Number(b.monto) - Number(a.monto);
            }
            return b.createdAt - a.createdAt;
        });

        const ofertas = [];
        for (let j = 0; j < deAviso.length; j++) {
            const o = deAviso[j];
            if (filtro.estado !== null && o.estado !== filtro.estado) {
                continue;
            }
            const comprador = datosUsuario(usuarios, o.compradorId);
            let mensaje = null;
            if (mensajes[o.id]) {
                mensaje = mensajes[o.id];
            }
            ofertas.push({
                idOferta: o.id,
                idComprador: o.compradorId,
                comprador: comprador.nombre,
                carrera: comprador.carrera,
                reputacion: comprador.reputacion,
                avatarCodigo: comprador.iniciales,
                fecha: fechaCorta(o.createdAt),
                creadoEn: o.createdAt,
                mensaje,
                monto: Number(o.monto),
                montoContraoferta: aNumero(o.montoContraoferta),
                montoAcordado: aNumero(o.montoAcordado),
                estado: o.estado,
                venceEn: o.venceEn,
                esMejorOferta: activas.length > 0 && mejor !== null && mejor.id === o.id
            });
        }
        if (ofertas.length === 0) {
            continue;
        }

        const rango = rangoDeOferta(aviso);
        let minimoAceptado = null;
        if (aviso.aceptaOfertas) {
            minimoAceptado = rango.minimo;
        }
        let mejorOferta = null;
        if (mejor !== null) {
            mejorOferta = mejorMonto;
        }

        grupos.push({
            idAviso: aviso.id,
            tituloAviso: aviso.titulo,
            imagenUrl: portada(aviso),
            estadoAviso: aviso.estado,
            precioPedido: rango.maximo,
            minimoAceptado,
            totalOfertas: deAviso.length,
            mejorOferta,
            ofertas
        });
    }

    res.status(200).json({ status: 'success', data: grupos });
};

export const listarEnviadas = async (req, res) => {
    const filtro = normalizarEstado(req.query.estado);
    if (!filtro.valido) {
        return res.status(400).json({ status: 'error', msg: 'El filtro de estado no es válido.' });
    }

    await vencerOfertas();

    const where = { compradorId: req.usuario.id, estado: { [Op.in]: ESTADOS_VISIBLES } };
    if (filtro.estado !== null) {
        where.estado = filtro.estado;
    }

    const enviadas = await oferta.findAll({ where, order: [['updatedAt', 'DESC'], ['id', 'DESC']] });
    if (enviadas.length === 0) {
        return res.status(200).json({ status: 'success', data: [] });
    }

    const idsAvisos = sinRepetidos(enviadas.map((o) => o.listingId));
    const avisos = await listing.findAll({ where: { id: idsAvisos }, include: [photo] });
    const usuarios = await buscarUsuarios(enviadas.map((o) => o.vendedorId));

    const data = [];
    for (let i = 0; i < enviadas.length; i++) {
        const o = enviadas[i];
        const aviso = buscarAviso(avisos, o.listingId);
        const vendedor = datosUsuario(usuarios, o.vendedorId);

        let tituloAviso = 'Aviso no disponible';
        let imagenUrl = null;
        let precioPedido = null;
        if (aviso !== null) {
            tituloAviso = aviso.titulo;
            imagenUrl = portada(aviso);
            precioPedido = Number(aviso.precio);
        }

        data.push({
            idOferta: o.id,
            idAviso: o.listingId,
            tituloAviso,
            imagenUrl,
            idVendedor: o.vendedorId,
            vendedor: vendedor.nombre,
            reputacionVendedor: vendedor.reputacion,
            fechaOferta: fechaCorta(o.createdAt),
            creadoEn: o.createdAt,
            montoOferta: Number(o.monto),
            contraoferta: aNumero(o.montoContraoferta),
            montoAcordado: aNumero(o.montoAcordado),
            precioPedido,
            estado: o.estado,
            venceEn: o.venceEn
        });
    }

    res.status(200).json({ status: 'success', data });
};


export const obtenerResumen = async (req, res) => {
    await vencerOfertas();

    const recibidas = await oferta.findAll({
        where: { vendedorId: req.usuario.id, estado: { [Op.in]: ESTADOS_VISIBLES } },
        attributes: ['id', 'estado']
    });
    const enviadas = await oferta.findAll({
        where: { compradorId: req.usuario.id, estado: { [Op.in]: ESTADOS_VISIBLES } },
        attributes: ['id', 'estado']
    });

    const conteoRecibidas = contarPorEstado(recibidas);
    const conteoEnviadas = contarPorEstado(enviadas);

    conteoRecibidas.porResponder = conteoRecibidas.Enviada;
    conteoEnviadas.porResponder = conteoEnviadas.Contraofertada;

    res.status(200).json({
        status: 'success',
        data: { recibidas: conteoRecibidas, enviadas: conteoEnviadas }
    });
};


export const obtenerHilo = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(404).json({ status: 'error', msg: 'La oferta no existe.' });
    }

    await vencerOfertas();

    const o = await oferta.findByPk(id);
    if (o === null) {
        return res.status(404).json({ status: 'error', msg: 'La oferta no existe.' });
    }

    let rol = null;
    if (o.vendedorId === req.usuario.id) {
        rol = 'vendedor';
    } else if (o.compradorId === req.usuario.id) {
        rol = 'comprador';
    }
    if (rol === null) {
        return res.status(403).json({ status: 'error', msg: 'No tienes acceso a esta oferta.' });
    }

    const aviso = await listing.findByPk(o.listingId, { include: [photo] });
    const movimientos = await movimientoOferta.findAll({
        where: { ofertaId: o.id },
        order: [['createdAt', 'ASC'], ['id', 'ASC']]
    });
    const usuarios = await buscarUsuarios([o.compradorId, o.vendedorId]);

    let idContraparte = o.vendedorId;
    if (rol === 'vendedor') {
        idContraparte = o.compradorId;
    }

    let primeraOferta = Number(o.monto);
    for (let i = 0; i < movimientos.length; i++) {
        if (movimientos[i].tipo === 'oferta') {
            primeraOferta = Number(movimientos[i].monto);
            break;
        }
    }

    let datosAviso = null;
    let precioPedido = null;
    if (aviso !== null) {
        const rango = rangoDeOferta(aviso);
        let montoMinimo = null;
        if (aviso.aceptaOfertas) {
            montoMinimo = rango.minimo;
        }
        precioPedido = Number(aviso.precio);
        datosAviso = {
            id: aviso.id,
            titulo: aviso.titulo,
            imagenUrl: portada(aviso),
            estado: aviso.estado,
            precio: precioPedido,
            montoMinimo
        };
    }

    const listaMovimientos = [];
    for (let i = 0; i < movimientos.length; i++) {
        const m = movimientos[i];

        let autor = 'sistema';
        if (m.autorId === o.compradorId) {
            autor = 'comprador';
        } else if (m.autorId === o.vendedorId) {
            autor = 'vendedor';
        }

        let autorNombre = 'Sistema';
        let autorIniciales = '';
        if (m.autorId !== null) {
            const datos = datosUsuario(usuarios, m.autorId);
            autorNombre = datos.nombre;
            autorIniciales = datos.iniciales;
        }

        listaMovimientos.push({
            id: m.id,
            tipo: m.tipo,
            autor,
            autorNombre,
            autorIniciales,
            esMio: m.autorId === req.usuario.id,
            monto: aNumero(m.monto),
            mensaje: m.mensaje,
            creadoEn: m.createdAt
        });
    }

    res.status(200).json({
        status: 'success',
        data: {
            idOferta: o.id,
            estado: o.estado,
            miRol: rol,
            iniciadaEn: o.createdAt,
            venceEn: o.venceEn,
            venceEnTexto: fechaCorta(o.venceEn),
            monto: Number(o.monto),
            montoContraoferta: aNumero(o.montoContraoferta),
            montoAcordado: aNumero(o.montoAcordado),
            aviso: datosAviso,
            contraparte: datosUsuario(usuarios, idContraparte),
            resumenMontos: {
                precioPedido,
                primeraOferta,
                ultimaDelComprador: Number(o.monto),
                contraofertaVigente: aNumero(o.montoContraoferta)
            },
            acciones: calcularAcciones(o, rol, aviso),
            totalMovimientos: movimientos.length,
            movimientos: listaMovimientos
        }
    });
};

export const obtenerOfertaActiva = async (req, res) => {
    const avisoId = Number(req.params.avisoId);
    if (!Number.isInteger(avisoId) || avisoId <= 0) {
        return res.status(404).json({ status: 'error', msg: 'El aviso no existe.' });
    }

    await vencerOfertas();

    const aviso = await listing.findByPk(avisoId);
    if (aviso === null) {
        return res.status(404).json({ status: 'error', msg: 'El aviso no existe.' });
    }

    const activa = await oferta.findOne({
        where: {
            listingId: avisoId,
            compradorId: req.usuario.id,
            estado: { [Op.in]: ESTADOS_ACTIVOS }
        }
    });

    let motivoNoPuede = null;
    if (aviso.userId === req.usuario.id) {
        motivoNoPuede = 'No puedes ofertar en tu propio aviso.';
    } else if (aviso.estado !== 'Publicado') {
        motivoNoPuede = 'Este aviso ya se cerró y no acepta ofertas.';
    } else if (activa !== null) {
        motivoNoPuede = 'Retira tu oferta actual para enviar otro monto.';
    }

    let datosOferta = null;
    if (activa !== null) {
        datosOferta = resumenOferta(activa);
        datosOferta.enviadaEn = activa.createdAt;
    }

    const rango = rangoDeOferta(aviso);
    res.status(200).json({
        status: 'success',
        data: {
            oferta: datosOferta,
            rango: { minimo: rango.minimo, maximo: rango.maximo },
            puedeOfertar: motivoNoPuede === null,
            motivoNoPuede
        }
    });
};
