import { Op } from 'sequelize';
import dbLibros from '../db/libros/models/index.cjs';
import { crearAcuerdo, eliminarAcuerdo } from '../services/integraciones.js';
import {
    ESTADOS_ACTIVOS,
    calcularVencimiento,
    vencerOfertas,
    anularOfertasDeAviso
} from '../services/OfertasService.js';
import {
    estaEnLista,
    soles,
    montoValido,
    mensajeValido,
    textoMensajeInvalido,
    rangoDeOferta,
    resumenOferta
} from '../utils/ofertas.js';

const { oferta, movimientoOferta, listing, sequelize } = dbLibros;

const fallar = async (res, t, codigo, msg, errores) => {
    await t.rollback();
    const cuerpo = { status: 'error', msg };
    if (errores) {
        cuerpo.errores = errores;
    }
    return res.status(codigo).json(cuerpo);
};

const registrarMovimiento = (o, autorId, tipo, monto, mensaje, t) => {
    return movimientoOferta.create(
        { ofertaId: o.id, autorId, tipo, monto, mensaje },
        { transaction: t }
    );
};

const cargarOferta = async (req, t) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return { codigo: 404, error: 'La oferta no existe.' };
    }

    const o = await oferta.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
    if (o === null) {
        return { codigo: 404, error: 'La oferta no existe.' };
    }

    let rol = null;
    if (o.vendedorId === req.usuario.id) {
        rol = 'vendedor';
    } else if (o.compradorId === req.usuario.id) {
        rol = 'comprador';
    }
    if (rol === null) {
        return { codigo: 403, error: 'No tienes acceso a esta oferta.' };
    }

    return { o, rol };
};

export const crearOferta = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const avisoId = Number(datos.avisoId);
    if (!Number.isInteger(avisoId) || avisoId <= 0) {
        return res.status(400).json({ status: 'error', msg: 'Indica el aviso al que quieres ofertar.' });
    }

    const monto = montoValido(datos.monto);
    if (monto === null) {
        return res.status(400).json({ status: 'error', msg: 'Ingresa un monto válido en soles.', errores: { monto: true } });
    }

    const mensaje = mensajeValido(datos.mensaje);
    if (!mensaje.valido) {
        return res.status(400).json({ status: 'error', msg: textoMensajeInvalido, errores: { mensaje: true } });
    }

    await vencerOfertas();

    const aviso = await listing.findByPk(avisoId);
    if (aviso === null) {
        return res.status(404).json({ status: 'error', msg: 'El aviso no existe.' });
    }
    if (aviso.userId === req.usuario.id) {
        return res.status(403).json({ status: 'error', msg: 'No puedes ofertar en tu propio aviso.' });
    }
    if (aviso.estado !== 'Publicado') {
        return res.status(409).json({ status: 'error', msg: 'Este aviso ya se cerró y no acepta ofertas.' });
    }

    const rango = rangoDeOferta(aviso);
    if (monto > rango.maximo) {
        return res.status(400).json({
            status: 'error',
            msg: 'La oferta no puede superar el precio pedido de ' + soles(rango.maximo) + '.',
            errores: { monto: true }
        });
    }
    if (monto < rango.minimo) {
        let texto = 'El vendedor no acepta ofertas por debajo de ' + soles(rango.minimo) + '.';
        if (!aviso.aceptaOfertas) {
            texto = 'Este aviso no acepta ofertas por un monto menor. Ofrece ' + soles(rango.maximo) + '.';
        }
        return res.status(400).json({ status: 'error', msg: texto, errores: { monto: true } });
    }

    const previa = await oferta.findOne({
        where: {
            listingId: avisoId,
            compradorId: req.usuario.id,
            estado: { [Op.in]: ESTADOS_ACTIVOS }
        }
    });
    if (previa !== null) {
        return res.status(409).json({
            status: 'error',
            msg: 'Ya tienes una oferta activa de ' + soles(previa.monto) + ' en este aviso.'
        });
    }

    const t = await sequelize.transaction();
    try {
        const nueva = await oferta.create(
            {
                listingId: avisoId,
                compradorId: req.usuario.id,
                vendedorId: aviso.userId,
                estado: 'Enviada',
                monto,
                venceEn: calcularVencimiento()
            },
            { transaction: t }
        );
        await registrarMovimiento(nueva, req.usuario.id, 'oferta', monto, mensaje.texto, t);
        await t.commit();

        res.status(201).json({
            status: 'success',
            msg: 'Tu oferta de ' + soles(monto) + ' se envió. Te avisaremos cuando el vendedor responda.',
            data: resumenOferta(nueva)
        });
    } catch (err) {
        if (!t.finished) {
            await t.rollback();
        }
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ status: 'error', msg: 'Ya tienes una oferta activa en este aviso.' });
        }
        throw err;
    }
};

export const contraofertar = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const monto = montoValido(datos.monto);
    if (monto === null) {
        return res.status(400).json({ status: 'error', msg: 'Ingresa un monto válido en soles.', errores: { monto: true } });
    }

    const mensaje = mensajeValido(datos.mensaje);
    if (!mensaje.valido) {
        return res.status(400).json({ status: 'error', msg: textoMensajeInvalido, errores: { mensaje: true } });
    }

    await vencerOfertas();

    const t = await sequelize.transaction();
    try {
        const carga = await cargarOferta(req, t);
        if (carga.error) {
            return fallar(res, t, carga.codigo, carga.error);
        }
        const o = carga.o;
        const rol = carga.rol;

        if (!estaEnLista(ESTADOS_ACTIVOS, o.estado)) {
            return fallar(res, t, 409, 'Esta oferta ya no está activa (' + o.estado.toLowerCase() + ').');
        }

        const aviso = await listing.findByPk(o.listingId, { transaction: t });
        if (aviso === null || aviso.estado !== 'Publicado') {
            return fallar(res, t, 409, 'Este aviso ya no está disponible para negociar.');
        }
        const precio = Number(aviso.precio);

        if (rol === 'vendedor') {
            if (monto <= Number(o.monto)) {
                return fallar(res, t, 400, 'Tu contraoferta debe ser mayor a la oferta recibida de ' + soles(o.monto) + '. Si te conviene, acéptala.', { monto: true });
            }
            if (monto > precio) {
                return fallar(res, t, 400, 'Tu contraoferta no puede superar tu precio pedido de ' + soles(precio) + '.', { monto: true });
            }
            await o.update(
                { estado: 'Contraofertada', montoContraoferta: monto, venceEn: calcularVencimiento() },
                { transaction: t }
            );
        } else {
            if (o.estado !== 'Contraofertada') {
                return fallar(res, t, 409, 'Debes esperar la respuesta del vendedor antes de proponer otro monto.');
            }
            if (monto <= Number(o.monto)) {
                return fallar(res, t, 400, 'Tu nueva propuesta debe ser mayor a tu oferta anterior de ' + soles(o.monto) + '.', { monto: true });
            }
            if (monto >= Number(o.montoContraoferta)) {
                return fallar(res, t, 400, 'Tu propuesta debe ser menor a la contraoferta de ' + soles(o.montoContraoferta) + '. Si te conviene, acéptala.', { monto: true });
            }
            await o.update(
                { estado: 'Enviada', monto, montoContraoferta: null, venceEn: calcularVencimiento() },
                { transaction: t }
            );
        }

        await registrarMovimiento(o, req.usuario.id, 'contraoferta', monto, mensaje.texto, t);
        await t.commit();

        res.status(200).json({ status: 'success', msg: 'Contraoferta enviada.', data: resumenOferta(o) });
    } catch (err) {
        if (!t.finished) {
            await t.rollback();
        }
        throw err;
    }
};


export const aceptarOferta = async (req, res) => {
    await vencerOfertas();

    const t = await sequelize.transaction();
    let acuerdo = null;
    try {
        const carga = await cargarOferta(req, t);
        if (carga.error) {
            return fallar(res, t, carga.codigo, carga.error);
        }
        const o = carga.o;
        const rol = carga.rol;

        if (!estaEnLista(ESTADOS_ACTIVOS, o.estado)) {
            return fallar(res, t, 409, 'Esta oferta ya no está activa (' + o.estado.toLowerCase() + ').');
        }

        let montoAcordado = Number(o.monto);
        if (rol === 'comprador') {
            if (o.estado !== 'Contraofertada') {
                return fallar(res, t, 409, 'El vendedor todavía no responde tu oferta.');
            }
            montoAcordado = Number(o.montoContraoferta);
        }

        const aviso = await listing.findByPk(o.listingId, { transaction: t, lock: t.LOCK.UPDATE });
        if (aviso === null || aviso.estado !== 'Publicado') {
            return fallar(res, t, 409, 'Este aviso ya no está disponible para negociar.');
        }

        await o.update({ estado: 'Aceptada', montoAcordado }, { transaction: t });
        await registrarMovimiento(o, req.usuario.id, 'aceptacion', montoAcordado, null, t);

        const rechazadas = await anularOfertasDeAviso(
            o.listingId,
            { excepto: o.id, mensaje: 'El aviso se reservó con otra oferta.' },
            t
        );

        await aviso.update({ estado: 'Reservado' }, { transaction: t });

        acuerdo = await crearAcuerdo({
            oferta: o,
            aviso,
            aceptadaPor: req.usuario.nombres + ' ' + req.usuario.apellidos
        });

        await t.commit();

        const data = resumenOferta(o);
        data.ofertasRechazadas = rechazadas;
        data.acuerdo = acuerdo;
        res.status(200).json({ status: 'success', msg: 'Oferta aceptada.', data });
    } catch (err) {
        if (!t.finished) {
            await t.rollback();
        }
        if (acuerdo !== null) {
            await eliminarAcuerdo(acuerdo.id);
        }
        throw err;
    }
};

export const rechazarOferta = async (req, res) => {
    let datos = req.body;
    if (!datos) {
        datos = {};
    }

    const mensaje = mensajeValido(datos.mensaje);
    if (!mensaje.valido) {
        return res.status(400).json({ status: 'error', msg: textoMensajeInvalido, errores: { mensaje: true } });
    }

    await vencerOfertas();

    const t = await sequelize.transaction();
    try {
        const carga = await cargarOferta(req, t);
        if (carga.error) {
            return fallar(res, t, carga.codigo, carga.error);
        }
        const o = carga.o;
        const rol = carga.rol;

        if (!estaEnLista(ESTADOS_ACTIVOS, o.estado)) {
            return fallar(res, t, 409, 'Esta oferta ya no está activa (' + o.estado.toLowerCase() + ').');
        }
        if (rol === 'comprador' && o.estado !== 'Contraofertada') {
            return fallar(res, t, 409, 'Solo puedes rechazar cuando el vendedor te hizo una contraoferta. Si quieres cancelar tu oferta, retírala.');
        }

        await o.update({ estado: 'Rechazada' }, { transaction: t });
        await registrarMovimiento(o, req.usuario.id, 'rechazo', null, mensaje.texto, t);
        await t.commit();

        res.status(200).json({ status: 'success', msg: 'Oferta rechazada.', data: resumenOferta(o) });
    } catch (err) {
        if (!t.finished) {
            await t.rollback();
        }
        throw err;
    }
};

export const retirarOferta = async (req, res) => {
    await vencerOfertas();

    const t = await sequelize.transaction();
    try {
        const carga = await cargarOferta(req, t);
        if (carga.error) {
            return fallar(res, t, carga.codigo, carga.error);
        }
        const o = carga.o;

        if (carga.rol !== 'comprador') {
            return fallar(res, t, 403, 'Solo el comprador puede retirar su oferta.');
        }
        if (o.estado !== 'Enviada') {
            return fallar(res, t, 409, 'Ya no puedes retirar esta oferta porque el vendedor respondió o la oferta dejó de estar activa.');
        }

        await o.update({ estado: 'Retirada' }, { transaction: t });
        await registrarMovimiento(o, req.usuario.id, 'retiro', null, null, t);
        await t.commit();

        res.status(200).json({
            status: 'success',
            msg: 'Oferta retirada. Puedes enviar una nueva cuando quieras.',
            data: resumenOferta(o)
        });
    } catch (err) {
        if (!t.finished) {
            await t.rollback();
        }
        throw err;
    }
};
