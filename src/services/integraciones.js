// Puntos de unión de las ofertas con las otras partes del proyecto.

import dbLibros from '../db/libros/models/index.cjs';
import dbAcuerdos from '../db/acuerdos/models/index.cjs';

const { listing, photo, category, course } = dbLibros;
const { acuerdo, acuerdoHistorial } = dbAcuerdos;


export const obtenerReputaciones = async (ids) => {
    return {};
};


const urlPublica = (ruta) => {
    if (!ruta) {
        return '';
    }
    if (ruta.startsWith('http')) {
        return ruta;
    }
    const base = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`;
    return base + ruta;
};

const siguienteCodigo = async () => {
    const existentes = await acuerdo.findAll({ attributes: ['codigo'] });
    let maximo = 2000;
    for (let i = 0; i < existentes.length; i++) {
        const numero = Number(String(existentes[i].codigo).replace('A-', ''));
        if (Number.isInteger(numero) && numero > maximo) {
            maximo = numero;
        }
    }
    return 'A-' + (maximo + 1);
};

const fechaActualTexto = () => {
    const ahora = new Date();
    const f = ahora.toLocaleDateString('es-PE', { timeZone: 'America/Lima', day: '2-digit', month: '2-digit', year: 'numeric' });
    const h = ahora.toLocaleTimeString('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit', hour12: false });
    return `${f} · ${h}`;
};


export const crearAcuerdo = async ({ oferta, aviso, aceptadaPor }) => {
    const completo = await listing.findByPk(aviso.id, { include: [photo, category, course] });

    let categoria = 'Sin categoría';
    if (completo.category) {
        categoria = completo.category.nombre;
        if (completo.course) {
            categoria = categoria + ' · ' + completo.course.nombre;
        }
    }

    let imagen = '';
    if (completo.photos && completo.photos.length > 0) {
        imagen = completo.photos[0].url;
        for (let i = 0; i < completo.photos.length; i++) {
            if (completo.photos[i].esPrincipal) {
                imagen = completo.photos[i].url;
            }
        }
    }

    for (let intento = 1; intento <= 3; intento++) {
        const t = await dbAcuerdos.sequelize.transaction();
        try {
            const codigo = await siguienteCodigo();
            const nuevo = await acuerdo.create(
                {
                    codigo,
                    compradorId: oferta.compradorId,
                    vendedorId: oferta.vendedorId,
                    productoTitulo: completo.titulo,
                    productoCategoria: categoria,
                    productoImagen: urlPublica(imagen),
                    precioOriginal: Number(completo.precio),
                    precioAcordado: Number(oferta.montoAcordado)
                },
                { transaction: t }
            );
            await acuerdoHistorial.create(
                {
                    acuerdoId: nuevo.id,
                    tipoDot: 'verde',
                    descripcion: `Oferta aceptada — S/ ${Number(oferta.montoAcordado).toFixed(2)}`,
                    fechaTexto: fechaActualTexto(),
                    actor: aceptadaPor
                },
                { transaction: t }
            );
            await t.commit();
            return { id: nuevo.id, codigo: nuevo.codigo };
        } catch (err) {
            await t.rollback();
            if (err.name === 'SequelizeUniqueConstraintError' && intento < 3) {
                continue;
            }
            throw err;
        }
    }
};

export const eliminarAcuerdo = async (id) => {
    await acuerdo.destroy({ where: { id } });
};
