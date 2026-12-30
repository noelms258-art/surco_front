import { paleta } from './paleta';

export const coloresGrafica = {
    ingresos: paleta.verde,
    gastos: paleta.ocre,
    positivo: paleta.verde,
    negativo: '#B84235',
    eje: paleta.linea,
    etiqueta: paleta.textoMedio,
    valor: paleta.texto,
};

// Tonos oscuros para mantener legibles los porcentajes blancos del anillo.
export const COLORES_GASTOS = {
    salarios: paleta.verde,
    activos: '#697636',
    productos: '#96621F',
    operativos: '#276968',
    administrativos: '#785044',
    iva: '#60666E',
};
