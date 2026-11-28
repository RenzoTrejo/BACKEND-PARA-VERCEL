import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import fs from 'fs';
import mainRouter from './routes/index.js';
import dbUsuarios from './db/usuarios/models/index.cjs';
import dbLibros from './db/libros/models/index.cjs';
import { iniciarVencimientoOfertas, vencerOfertas } from './services/OfertasService.js';
dotenv.config();

if (!process.env.JWT_SECRET) {
    console.error('Falta JWT_SECRET en el archivo .env');
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// En Vercel la app corre como una función: no hay disco propio ni puerto que abrir
const EN_VERCEL = Boolean(process.env.VERCEL);

// Vercel atiende por HTTPS a través de un proxy: así req.protocol devuelve "https"
app.set('trust proxy', 1);

if (!EN_VERCEL) {
    fs.mkdirSync('uploads', { recursive: true });
}

// FRONTEND_URL admite varias direcciones separadas por comas
const origenesPermitidos = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origen) => origen.trim().replace(/\/$/, ''))
    .filter(Boolean);

app.use(cors({ origin: origenesPermitidos }));

app.use(express.json({ limit: '2mb' }));

// Fotos de los avisos
app.use('/uploads', express.static('uploads'));

if (EN_VERCEL) {
    let ultimaRevision = 0;
    app.use('/api/v1/ofertas', async (req, res, next) => {
        if (Date.now() - ultimaRevision > 5 * 60 * 1000) {
            ultimaRevision = Date.now();
            try {
                await vencerOfertas();
            } catch (err) {
                console.error(`No se pudieron vencer las ofertas: ${err.message}`);
            }
        }
        next();
    });
}

app.use('/api/v1', mainRouter);

app.use((req, res) => {
    res.status(404).json({ status: 'error', msg: 'Ruta no existe !!' });
});

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ status: 'error', msg: 'El cuerpo de la petición no es un JSON válido.' });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ status: 'error', msg: 'La información enviada es demasiado pesada.' });
    }
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ status: 'error', msg: 'Ese registro ya existe.' });
    }
    // Errores de multer (tipo/tamaño de foto)
    if (err.name === 'MulterError' || err.message === 'Solo se permiten archivos JPG o PNG') {
        return res.status(400).json({ status: 'error', msg: err.message });
    }
    console.error(err);
    res.status(500).json({ status: 'error', msg: 'Ocurrió un error en el servidor.' });
});

// Comprueba las dos conexiones antes de abrir el puerto
const conectar = async () => {
    for (const [nombre, db] of [['tablon_ulima', dbUsuarios], ['tablon_libros', dbLibros]]) {
        try {
            await db.sequelize.authenticate();
            console.log(`Conectado a la base ${nombre}`);
        } catch (err) {
            console.error(`No se pudo conectar a la base ${nombre}: ${err.message}`);
            console.error('¿Ejecutaste "npm run db:setup"?');
            process.exit(1);
        }
    }
    app.listen(PORT, () => {
        console.log(`Servidor iniciado en PORT ${PORT}`);
        iniciarVencimientoOfertas();
    });
};

if (!EN_VERCEL) {
    conectar();
}

export default app;