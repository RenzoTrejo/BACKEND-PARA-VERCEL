export const DOMINIO_ULIMA = '@aloe.ulima.edu.pe';

export const CARRERAS_ULIMA = [
    'Administración',
    'Arquitectura',
    'Contabilidad y Finanzas',
    'Derecho',
    'Economía',
    'Ingeniería Civil',
    'Ingeniería Industrial',
    'Ingeniería de Sistemas',
    'Marketing',
    'Negocios Internacionales',
    'Psicología',
    'Comunicación'
];

export const CICLOS_ULIMA = [
    'Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto',
    'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo'
].map((c) => `${c} ciclo`);

export const PUNTOS_ENCUENTRO = [
    'Biblioteca',
    'Puerta 1',
    'Cafetería del pabellón E',
    'Explanada central',
    'Patio del pabellón H'
];

export const normalizarCorreo = (correo) => String(correo || '').trim().toLowerCase();

export const correoValido = (correo) => normalizarCorreo(correo).endsWith(DOMINIO_ULIMA);

export const contrasenaValida = (p) =>
    typeof p === 'string' && p.length >= 8 && /[A-Z]/.test(p) && /\d/.test(p);

export const telefonoValido = (t) =>
    t === '' || /^9\d{8}$/.test(String(t).replace(/\s/g, ''));

export const fotoValida = (foto) =>
    typeof foto === 'string' && foto.startsWith('data:image/') && foto.length <= 1_500_000;

export const textoValido = (t) => typeof t === 'string' && t.trim() !== '' && t.trim().length <= 100;
