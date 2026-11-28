
import { ESTADOS_VISIBLES } from '../services/OfertasService.js';

const MAX_MENSAJE = 300;
const MONTO_MAXIMO = 99999.99;

export const estaEnLista = (lista, valor) => {
    for (let i = 0; i < lista.length; i++) {
        if (lista[i] === valor) {
            return true;
        }
    }
    return false;
};

export const sinRepetidos = (lista) => {
    const resultado = [];
    for (let i = 0; i < lista.length; i++) {
        if (!estaEnLista(resultado, lista[i])) {
            resultado.push(lista[i]);
        }
    }
    return resultado;
};

export const aNumero = (valor) => {
    if (valor === null || valor === undefined) {
        return null;
    }
    return Number(valor);
};

export const soles = (valor) => 'S/ ' + Number(valor).toFixed(2);

export const fechaCorta = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-PE', {
        timeZone: 'America/Lima',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

export const montoValido = (valor) => {
    let n = valor;
    if (typeof n === 'string') {
        n = Number(n.replace(',', '.'));
    }
    if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0 || n > MONTO_MAXIMO) {
        return null;
    }
    return Math.round(n * 100) / 100;
};

export const mensajeValido = (valor) => {
    if (valor === undefined || valor === null) {
        return { valido: true, texto: null };
    }
    if (typeof valor !== 'string') {
        return { valido: false, texto: null };
    }
    const limpio = valor.trim();
    if (limpio === '') {
        return { valido: true, texto: null };
    }
    if (limpio.length > MAX_MENSAJE) {
        return { valido: false, texto: null };
    }
    return { valido: true, texto: limpio };
};

export const textoMensajeInvalido = 'El mensaje no puede pasar de ' + MAX_MENSAJE + ' caracteres.';

export const iniciales = (usuario) => {
    let a = '';
    let b = '';
    if (usuario.nombres) {
        a = usuario.nombres.trim().charAt(0);
    }
    if (usuario.apellidos) {
        b = usuario.apellidos.trim().charAt(0);
    }
    const resultado = (a + b).toUpperCase();
    if (resultado === '') {
        return '?';
    }
    return resultado;
};

export const portada = (aviso) => {
    const fotos = aviso.photos;
    if (!fotos || fotos.length === 0) {
        return null;
    }
    for (let i = 0; i < fotos.length; i++) {
        if (fotos[i].esPrincipal) {
            return fotos[i].url;
        }
    }
    return fotos[0].url;
};

export const rangoDeOferta = (aviso) => {
    const precio = Number(aviso.precio);
    let minimo = precio;
    if (aviso.aceptaOfertas) {
        if (aviso.montoMinimo !== null && aviso.montoMinimo !== undefined) {
            minimo = Number(aviso.montoMinimo);
        } else {
            minimo = 0.01;
        }
    }
    return { minimo, maximo: precio };
};

export const normalizarEstado = (valor) => {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
        return { valido: true, estado: null };
    }
    const buscado = String(valor).trim().toLowerCase();
    if (buscado === 'todas' || buscado === 'todos') {
        return { valido: true, estado: null };
    }
    const singular = buscado.replace(/s$/, '');
    for (let i = 0; i < ESTADOS_VISIBLES.length; i++) {
        if (ESTADOS_VISIBLES[i].toLowerCase() === singular) {
            return { valido: true, estado: ESTADOS_VISIBLES[i] };
        }
    }
    return { valido: false, estado: null };
};

export const resumenOferta = (o) => ({
    idOferta: o.id,
    idAviso: o.listingId,
    estado: o.estado,
    monto: aNumero(o.monto),
    montoContraoferta: aNumero(o.montoContraoferta),
    montoAcordado: aNumero(o.montoAcordado),
    venceEn: o.venceEn
});
