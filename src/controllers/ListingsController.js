import multer from "multer";
import path from "path";
import fs from "fs";
import db from "../db/libros/models/index.cjs";
import dbUsuarios from "../db/usuarios/models/index.cjs";

const { listing, photo, category, course } = db;

// Configuración de multer para guardar imágenes en /uploads
// Multer deja cada imagen en memoria; luego guardarFoto decide dónde guardarla
const storage = multer.memoryStorage();

// En Vercel (o con un token de Blob) las fotos van a Vercel Blob; en local, a la carpeta /uploads
const USAR_BLOB = Boolean(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN);

const guardarFoto = async (file) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const nombre = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;

  if (USAR_BLOB) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`avisos/${nombre}`, file.buffer, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.mimetype,
    });
    return blob.url;
  }

  fs.mkdirSync("uploads", { recursive: true });
  fs.writeFileSync(path.join("uploads", nombre), file.buffer);
  return `/uploads/${nombre}`;
};

const borrarArchivoFoto = async (url) => {
  if (/^https?:\/\//.test(url)) {
    // Solo se borran de Blob las fotos subidas ahí (las de ejemplo vienen de otras webs)
    if (USAR_BLOB && url.includes(".blob.vercel-storage.com")) {
      const { del } = await import("@vercel/blob");
      await del(url);
    }
    return;
  }
  const ruta = url.replace(/^\//, "");
  if (fs.existsSync(ruta)) fs.unlinkSync(ruta);
};

export const upload = multer({
  storage,
  // Vercel acepta peticiones de hasta 4.5 MB en total
  limits: { fileSize: 4 * 1024 * 1024 },

  fileFilter: (req, file, cb) => {
    const ok = ["image/jpeg", "image/png"].includes(file.mimetype);
    cb(ok ? null : new Error("Solo se permiten archivos JPG o PNG"), ok);
  },
});

// Listar avisos (con filtros opcionales ?userId=1&estado=Publicado)
export const getListings = async (req, res) => {
  const { userId, estado } = req.query;
  const where = {};
  if (userId) where.userId = userId;
  if (estado) where.estado = estado;

  const avisos = await listing.findAll({
    where,
    include: [photo, category, course],
    order: [["createdAt", "DESC"]],
  });

  res.status(200).json(avisos);
};

// Crear aviso (Borrador o Publicado)
export const createListing = async (req, res) => {
  const { titulo, precio, montoMinimo, categoryId, publicar } = req.body;

  if (publicar) {
    if (!titulo || titulo.length < 15)
      return res.status(400).json({ msg: "El título debe tener al menos 15 caracteres." });
    if (!categoryId)
      return res.status(400).json({ msg: "Este campo es obligatorio." });
    if (montoMinimo && Number(montoMinimo) > Number(precio))
      return res.status(400).json({ msg: "El mínimo no puede ser mayor que el precio pedido." });
  }

  try {
    // userId vive en otra base (tablon_ulima), así que se valida aquí en vez de con una FK
    const autor = await dbUsuarios.user.findByPk(req.body.userId);
    if (!autor) return res.status(400).json({ msg: "El usuario del aviso no existe." });

    const nuevo = await listing.create({
      ...req.body,
      estado: publicar ? "Publicado" : "Borrador",
      publicadoEn: publicar ? new Date() : null,
    });
    res.status(201).json(nuevo);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// Cambiar estado del aviso (Publicado, Pausado, Vendido, etc.)
export const updateEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  if (typeof estado !== "string" || !estado.trim()) {
    return res.status(400).json({ msg: "Debes indicar un estado válido para el aviso." });
  }

  try {
    const aviso = await listing.findByPk(id);
    if (!aviso) return res.status(404).json({ msg: "Aviso no encontrado" });

    const nuevoEstado = estado.trim();
    const estabaVendido = aviso.estado === "Vendido";
    const quedaVendido = nuevoEstado === "Vendido";

    // Registrar la fecha solo cuando el aviso pasa por primera vez (en esta venta)
    // al estado Vendido. Si se vuelve a enviar el mismo estado, se conserva la fecha.
    const cambios = { estado: nuevoEstado };
    if (quedaVendido && !estabaVendido) {
      cambios.vendidoEn = new Date();
    } else if (!quedaVendido && estabaVendido) {
      // Si el aviso vuelve a estar disponible, una venta futura debe tener su propia fecha.
      cambios.vendidoEn = null;
    }

    await aviso.update(cambios);
    return res.status(200).json({
      success: true,
      msg: "Estado del aviso actualizado correctamente.",
      aviso
    });
  } catch (err) {
    return res.status(500).json({ msg: err.message });
  }
};

// Eliminar un aviso
export const deleteListing = async (req, res) => {
  const { id } = req.params;
  const filas = await listing.destroy({ where: { id } });
  if (filas === 0) return res.status(404).json({ msg: "Aviso no encontrado" });
  res.status(200).json(`Aviso con ID ${id} eliminado`);
};

// Subir hasta 6 fotos a un aviso
export const uploadPhotos = async (req, res) => {
  try {
    const aviso = await listing.findByPk(req.params.id, { include: [photo] });
    if (!aviso) return res.status(404).json({ msg: "Aviso no encontrado" });

    const actuales = aviso.photos?.length || 0;
    if (actuales + req.files.length > 6)
      return res.status(400).json({ msg: "Máximo 6 fotografías por aviso" });

        const urls = await Promise.all(req.files.map((f) => guardarFoto(f)));

    const nuevas = await Promise.all(
      urls.map((url, i) =>
        photo.create({
          listingId: aviso.id,
          url,
          orden: actuales + i + 1,
          esPrincipal: actuales === 0 && i === 0,
        })
      )
    );
    res.status(201).json(nuevas);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// Marcar una foto como principal
export const setPrincipal = async (req, res) => {
  await photo.update({ esPrincipal: false }, { where: { listingId: req.params.id } });
  await photo.update({ esPrincipal: true }, { where: { id: req.params.photoId } });
  res.status(200).json({ msg: "Foto principal actualizada" });
};

// Eliminar una foto del disco y de la base de datos
export const deletePhoto = async (req, res) => {
  const foto = await photo.findByPk(req.params.photoId);
  if (!foto) return res.status(404).json({ msg: "Foto no encontrada" });

   try {
    await borrarArchivoFoto(foto.url);
  } catch (err) {
    console.error(`No se pudo borrar el archivo de la foto: ${err.message}`);
  }
  await foto.destroy();
  res.status(200).json({ msg: "Foto eliminada" });
};