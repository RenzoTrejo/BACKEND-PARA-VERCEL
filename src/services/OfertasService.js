import { Op } from 'sequelize';
import dbLibros from '../db/libros/models/index.cjs';

const { oferta, movimientoOferta } = dbLibros;

export const DIAS_VIGENCIA = 7;
export const ESTADOS_ACTIVOS = ['Enviada', 'Contraofertada'];
// "Retirada" no se muestra en las listas
export const ESTADOS_VISIBLES = ['Enviada', 'Contraofertada', 'Aceptada', 'Rechazada', 'Vencida'];

export const calcularVencimiento = () => {
    return new Date(Date.now() + DIAS_VIGENCIA * 24 * 60 * 60 * 1000);
};

// Marca como vencidas las ofertas activas que pasaron su fecha límite
export const vencerOfertas = async () => {
    const vencidas = await oferta.findAll({
        where: {
            estado: { [Op.in]: ESTADOS_ACTIVOS },
            venceEn: { [Op.lt]: new Date() }
        }
    });

    let cantidad = 0;
    for (let i = 0; i < vencidas.length; i++) {
        // El "where estado" evita registrar dos veces el vencimiento si dos peticiones llegan a la vez
        const [filas] = await oferta.update(
            { estado: 'Vencida' },
            { where: { id: vencidas[i].id, estado: { [Op.in]: ESTADOS_ACTIVOS } } }
        );
        if (filas === 1) {
            await movimientoOferta.create({ ofertaId: vencidas[i].id, autorId: null, tipo: 'vencimiento' });
            cantidad++;
        }
    }
    return cantidad;
};

// Rechaza las ofertas activas de un aviso. Lo usa "aceptar" (con excepto) y también
// la Parte 2 cuando un aviso se pausa, se vende o se elimina (modal 2.6).
export const anularOfertasDeAviso = async (listingId, opciones, transaction) => {
    let excepto = null;
    let mensaje = null;
    if (opciones) {
        if (opciones.excepto) {
            excepto = opciones.excepto;
        }
        if (opciones.mensaje) {
            mensaje = opciones.mensaje;
        }
    }

    const where = { listingId, estado: { [Op.in]: ESTADOS_ACTIVOS } };
    if (excepto !== null) {
        where.id = { [Op.ne]: excepto };
    }

    const activas = await oferta.findAll({ where, transaction });
    for (let i = 0; i < activas.length; i++) {
        await activas[i].update({ estado: 'Rechazada' }, { transaction });
        await movimientoOferta.create(
            { ofertaId: activas[i].id, autorId: activas[i].vendedorId, tipo: 'rechazo', mensaje },
            { transaction }
        );
    }
    return activas.length;
};

// Revisa los vencimientos cada cierto tiempo mientras el servidor está encendido
export const iniciarVencimientoOfertas = () => {
    const revisar = async () => {
        try {
            const cantidad = await vencerOfertas();
            if (cantidad > 0) {
                console.log(`Ofertas vencidas: ${cantidad}`);
            }
        } catch (err) {
            console.error(`No se pudieron vencer las ofertas: ${err.message}`);
        }
    };

    revisar();
    setInterval(revisar, 10 * 60 * 1000).unref();
};
