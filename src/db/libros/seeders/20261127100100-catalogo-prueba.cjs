'use strict';
const { Sequelize } = require('sequelize');
const cfgUsuarios = require('../../config/usuarios.config.cjs').development;
const categorias = [
  "Libros de texto",
  "Calculadoras",
  "Instrumentos de dibujo",
  "Apuntes y guías",
  "Uniformes y mandiles",
  "Material de laboratorio",
  "Laptops y accesorios"
];

const avisos = [
  {
    "correo": "rosa.quispe@prueba.com",
    "titulo": "Cálculo de una variable — Stewart, 8.ª ed.",
    "descripcion": "Muy buen uso, sin daños",
    "categoria": "Libros de texto",
    "curso": "Cálculo I",
    "condicion": "Muy buen estado",
    "estado": "Publicado",
    "precio": 95,
    "fecha": "2026-08-18",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOEOWkuy84T0GoGdFSLQLoio_uhR8YAf4GvZThMmeIxg&s=10",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBzHNjoNuMgrIdIjM5f5Hhl-sIvKQpRbJwFZ9a0E8k0Q&s=10",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbRTLEukjfeNa-_CqNGRWL3vJ1ZZQOUgHerRHnv-NabQ&s"
    ]
  },
  {
    "correo": "rosa.quispe@prueba.com",
    "titulo": "Calculadora científica ClassWiz fx-991",
    "descripcion": "Calculadora Cientifica ClassWiz fx-991, nueva",
    "categoria": "Calculadoras",
    "curso": "Física II",
    "condicion": "Como nuevo",
    "estado": "Publicado",
    "precio": 120,
    "fecha": "2026-08-22",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzQWKXesAbnfomLwKJ5rQm4_d4y40MnyYUvF7ouAuVMA&s=10",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMFN08_Px8V8GyVBt7OK6wV7hTOd9W8L6Tm_q-0aDvJai6Z05NKW4UK0pv&s=10",
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRu5P2ghUXV1oRl1zNKTZl-vbc9YZCZGOW3RyFiExIIjA&s=10"
    ]
  },
  {
    "correo": "rosa.quispe@prueba.com",
    "titulo": "Juego de escuadras y escalímetro Faber",
    "descripcion": "Buen estado, recien adquirido",
    "categoria": "Instrumentos de dibujo",
    "curso": "Dibujo Técnico",
    "condicion": "Buen estado",
    "estado": "Publicado",
    "precio": 38,
    "fecha": "2026-08-10",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHEnu7D1EGI69ch6Cb-8rW11uVANYGgCucWJSeC1xaIA&s=10"
    ]
  },
  {
    "correo": "rosa.quispe@prueba.com",
    "titulo": "Apuntes de Contabilidad General — 2 ciclos",
    "descripcion": "Apuntes a mano de dos ciclos, ordenados por unidad, con ejercicios resueltos.",
    "categoria": "Apuntes y guías",
    "curso": "Contabilidad General",
    "condicion": "Con marcas de uso",
    "estado": "Publicado",
    "precio": 25,
    "fecha": "2026-08-29",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUqXFAuy3RGeCXqWv60jZpN4M_cyBkU0i9juo79hKxSw&s=10"
    ]
  },
  {
    "correo": "rosa.quispe@prueba.com",
    "titulo": "Mandil de laboratorio talla M",
    "descripcion": "Mandil blanco talla M, lavado y planchado. Usado un ciclo en Química General.",
    "categoria": "Uniformes y mandiles",
    "curso": "Química General",
    "condicion": "Buen estado",
    "estado": "Publicado",
    "precio": 45,
    "fecha": "2026-09-01",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhjRwgYqJ3ewxzr1B-KYuClyH79kf9f95edhgKTAdUqA&s=10"
    ]
  },
  {
    "correo": "ivan.palomino@prueba.com",
    "titulo": "Cálculo — Larson, tomo I",
    "descripcion": "Cálculo de una variable con pocas marcas a lápiz. Trae las respuestas de los ejercicios impares.",
    "categoria": "Libros de texto",
    "curso": "Cálculo I",
    "condicion": "Muy buen estado",
    "estado": "Publicado",
    "precio": 78,
    "fecha": "2026-08-15",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvPSWiFpAUrtBeDaqbXAKySwz8mdGB_X4gmtDZ4ow9pA&s=10"
    ]
  },
  {
    "correo": "paola.zegarra@prueba.com",
    "titulo": "Solucionario de Cálculo I anillado",
    "descripcion": "Solucionario con los problemas de las prácticas de Cálculo I resueltos paso a paso.",
    "categoria": "Apuntes y guías",
    "curso": "Cálculo I",
    "condicion": "Muy buen estado",
    "estado": "Publicado",
    "precio": 45,
    "fecha": "2026-08-20",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7VqXmUTWS8JDUq2nZ7FvEtQDZqcVzkRcX043aH-Bbgw&s=10"
    ]
  },
  {
    "correo": "ivan.palomino@prueba.com",
    "titulo": "Cálculo diferencial e integral — Purcell",
    "descripcion": "Edición completa, sin hojas sueltas. Solo tiene el nombre escrito en la primera página.",
    "categoria": "Libros de texto",
    "curso": "Cálculo I",
    "condicion": "Muy buen estado",
    "estado": "Publicado",
    "precio": 62,
    "fecha": "2026-08-12",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCl2kO3G4-oMdNZr3__4NHY75vd2kyAsfHGr75m6y0Lw&s=10"
    ]
  },
  {
    "correo": "paola.zegarra@prueba.com",
    "titulo": "Estuche de dibujo técnico Staedtler",
    "descripcion": "Estuche con compás, escuadras y portaminas. Se usó una sola vez en Dibujo Técnico.",
    "categoria": "Instrumentos de dibujo",
    "curso": "Dibujo Técnico",
    "condicion": "Como nuevo",
    "estado": "Vendido",
    "precio": 52,
    "fecha": "2026-08-19",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiSrlsLJ2Oj4NaS2g8mxXFLoK-mvMFaHkfqwOU9rk31w&s=10"
    ]
  },
  {
    "correo": "renzo.cardenas@prueba.com",
    "titulo": "Apuntes de Estadística Aplicada",
    "descripcion": "Apuntes del ciclo completo con formulario y ejercicios de práctica.",
    "categoria": "Apuntes y guías",
    "curso": "Estadística Aplicada",
    "condicion": "Buen estado",
    "estado": "Publicado",
    "precio": 30,
    "fecha": "2026-08-23",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmyk9y-_f8voBzIpt8VOGZv0WrbEBeWng59yoQkKgY5w&s=10"
    ]
  },
  {
    "correo": "marco.loayza@prueba.com",
    "titulo": "Set de portaobjetos y cubreobjetos",
    "descripcion": "Caja con 50 portaobjetos y 100 cubreobjetos sin usar.",
    "categoria": "Material de laboratorio",
    "curso": "Química General",
    "condicion": "Como nuevo",
    "estado": "Publicado",
    "precio": 22,
    "fecha": "2026-08-26",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoeViGl0oJeSvmY_wH67KPxJ4seQ0ESP0StPxP6wI9Cg&s=10"
    ]
  },
  {
    "correo": "ivan.palomino@prueba.com",
    "titulo": "Serway Física, tomo II",
    "descripcion": "Tomo II de Física para ciencias e ingeniería. Algunos subrayados en los capítulos de electricidad.",
    "categoria": "Libros de texto",
    "curso": "Física II",
    "condicion": "Buen estado",
    "estado": "Publicado",
    "precio": 98,
    "fecha": "2026-08-13",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIFGkccvriWku_Zyuu6eEgjt7B2sZsiQhlrDwQZNSHNg&s=10"
    ]
  },
  {
    "correo": "carla.huamani@prueba.com",
    "titulo": "Separatas de Física II — ciclo completo",
    "descripcion": "Todas las separatas del ciclo en una carpeta, ordenadas por semana.",
    "categoria": "Apuntes y guías",
    "curso": "Física II",
    "condicion": "Buen estado",
    "estado": "Publicado",
    "precio": 30,
    "fecha": "2026-08-28",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFj4DwScLxdkeIBKu0ooejD4RGol5my9NhqqEZwH3NAQ&s=10"
    ]
  },
  {
    "correo": "renzo.cardenas@prueba.com",
    "titulo": "Laptop Lenovo ThinkPad T14 reacondicionada",
    "descripcion": "Laptop con 16 GB de RAM y SSD de 256 GB. Incluye el cargador original.",
    "categoria": "Laptops y accesorios",
    "curso": null,
    "condicion": "Buen estado",
    "estado": "Publicado",
    "precio": 450,
    "fecha": "2026-08-30",
    "imagenes": [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcROsNeC7HVa6q8RHRAzUsRaW6b3Fg_CtBdPZR56vxG63A&s=10"
    ]
  }
];

// Los vendedores están en la base tablon_ulima: abrimos una conexión corta para leer sus ids
async function idsVendedores() {
  const bd = new Sequelize(cfgUsuarios.database, cfgUsuarios.username, cfgUsuarios.password, {
    host: cfgUsuarios.host, port: cfgUsuarios.port, dialect: 'postgres', logging: false,
    dialectOptions: cfgUsuarios.dialectOptions
  });
  try {
    const correos = [...new Set(avisos.map(a => a.correo))];
    const [filas] = await bd.query('SELECT id, correo FROM users WHERE correo IN (:correos)', { replacements: { correos } });
    return Object.fromEntries(filas.map(f => [f.correo, f.id]));
  } finally {
    await bd.close();
  }
}

module.exports = {
  async up(queryInterface) {
    const sq = queryInterface.sequelize;
    const ahora = new Date();

    const ids = await idsVendedores();
    const correos = [...new Set(avisos.map(a => a.correo))];
    if (correos.some(c => !ids[c])) {
      throw new Error('Faltan vendedores en tablon_ulima. Corre primero el seeder de vendedores (usuarios).');
    }

    // Categorías que falten (solo agrega; las que ya existen no se tocan)
    for (const nombre of categorias) {
      const [hay] = await sq.query('SELECT id FROM categories WHERE nombre = :nombre', { replacements: { nombre } });
      if (hay.length === 0) {
        await queryInterface.bulkInsert('categories', [{ nombre, createdAt: ahora, updatedAt: ahora }], {});
      }
    }
    const [cats] = await sq.query('SELECT id, nombre FROM categories');
    const [curs] = await sq.query('SELECT id, nombre FROM courses');
    const catId = Object.fromEntries(cats.map(c => [c.nombre, c.id]));
    const curId = Object.fromEntries(curs.map(c => [c.nombre, c.id]));

    for (const a of avisos) {
      const userId = ids[a.correo];
      // Si el aviso ya está (seeder corrido antes), se salta: no duplica
      const [ya] = await sq.query('SELECT id FROM listings WHERE titulo = :t AND "userId" = :u', { replacements: { t: a.titulo, u: userId } });
      if (ya.length > 0) continue;

      const publicado = new Date(a.fecha + 'T12:00:00Z');
      await queryInterface.bulkInsert('listings', [{
        userId,
        titulo: a.titulo,
        descripcion: a.descripcion,
        estadoProducto: a.condicion,
        estado: a.estado,
        precio: a.precio,
        aceptaOfertas: true,
        montoMinimo: null,
        publicadoEn: publicado,
        categoryId: catId[a.categoria] || null,
        courseId: a.curso ? curId[a.curso] || null : null,
        createdAt: publicado,
        updatedAt: publicado
      }], {});

      const [[nuevo]] = await sq.query('SELECT id FROM listings WHERE titulo = :t AND "userId" = :u ORDER BY id DESC LIMIT 1', { replacements: { t: a.titulo, u: userId } });
      for (let i = 0; i < a.imagenes.length; i++) {
        await queryInterface.bulkInsert('photos', [{
          url: a.imagenes[i],
          orden: i + 1,
          esPrincipal: i === 0,
          listingId: nuevo.id,
          createdAt: ahora,
          updatedAt: ahora
        }], {});
      }
    }
  },

  async down(queryInterface) {
    const sq = queryInterface.sequelize;
    const ids = await idsVendedores();
    // Borra SOLO los avisos de prueba (de los vendedores @prueba.com); sus fotos se borran en cascada.
    // Las categorías agregadas no se borran porque otras partes pueden usarlas.
    for (const a of avisos) {
      if (!ids[a.correo]) continue;
      await sq.query('DELETE FROM listings WHERE titulo = :t AND "userId" = :u', { replacements: { t: a.titulo, u: ids[a.correo] } });
    }
  }
};
