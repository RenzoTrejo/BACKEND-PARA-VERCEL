export const usuarioPublico = (usuario) => ({
    id: usuario.id,
    nombres: usuario.nombres,
    apellidos: usuario.apellidos,
    correo: usuario.correo,
    carrera: usuario.carrera,
    ciclo: usuario.ciclo,
    telefono: usuario.telefono || '',
    foto: usuario.foto || null,
    puntoEncuentro: usuario.puntoEncuentro || null,
    rol: usuario.rol,
    fechaRegistro: usuario.createdAt
});
