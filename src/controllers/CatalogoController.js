import db from '../db/libros/models/index.cjs';
import dbUsuarios from '../db/usuarios/models/index.cjs';

const { listing, photo, category, course } = db;


const mesAnio = (fecha) => {
  const d = new Date(fecha);
  return String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + d.getUTCFullYear();
};


export const listarCatalogo = async (req, res) => {
  try {
    const avisos = await listing.findAll({
      where: { estado: ['Publicado', 'Vendido'] },
      include: [photo, category, course],
      order: [['publicadoEn', 'DESC'], [photo, 'orden', 'ASC']],
    });


    const ids = [...new Set(avisos.map((a) => a.userId))];
    const usuarios = await dbUsuarios.user.findAll({
      where: { id: ids },
      attributes: ['id', 'nombres', 'apellidos', 'carrera', 'ciclo', 'createdAt'],
    });
    const porId = Object.fromEntries(usuarios.map((u) => [u.id, u]));

    const origen = `${req.protocol}://${req.get('host')}`;

    const lista = avisos.map((a) => {
      const u = porId[a.userId];
      const fecha = a.publicadoEn || a.createdAt;

      return {
        id: a.id,
        titulo: a.titulo,
        descripcion: a.descripcion || '',
        categoria: a.category ? a.category.nombre : '',
        curso: a.course ? a.course.nombre : '',
        condicion: a.estadoProducto,
        estado: a.estado,
        precio: Number(a.precio),
        fecha: new Date(fecha).toISOString().slice(0, 10),

        imagenes: a.photos.map((f) => (f.url.startsWith('/') ? origen + f.url : f.url)),
        vendedor: {
          id: a.userId,
          nombre: u ? `${u.nombres} ${u.apellidos}` : 'Vendedor ULima',
          carrera: u ? u.carrera || 'Estudiante' : 'Estudiante',
          ciclo: u ? u.ciclo || '' : '',
          desde: u ? mesAnio(u.createdAt) : '',

          acuerdos: 0,
          calificacion: null,
        },
      };
    });

    res.status(200).json(lista);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'error', msg: 'No se pudo obtener el catálogo.' });
  }
};
