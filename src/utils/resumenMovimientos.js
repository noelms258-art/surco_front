function factores(tipo, dato) {
    switch (tipo) {
        case 'agricola':
        case 'operativo':
            return [dato.txtUnd, dato.txtImp];
        case 'ingreso': {
            const forma = dato.tipCobro ?? '';
            if (forma.includes('H')) return [dato.txtHoras, dato.txtImpHoras];
            if (forma.includes('K') && !forma.includes('I')) return [dato.txtKgs, dato.txtImpKgs];
            return [dato.txtImporte];
        }
        default:
            return [dato.txtImp];
    }
}

// Conservar los decimales de unidades y precios hasta presentar el total.
function importe(tipo, dato) {
    let unidades = BigInt(1);
    let escala = 0;
    for (const factor of factores(tipo, dato)) {
        const [entero, fraccion = ''] = String(factor).trim().replace(',', '.').split('.');
        unidades *= BigInt(entero + fraccion);
        escala += fraccion.length;
    }
    return { unidades, escala };
}

const potenciaDiez = escala => BigInt('1' + '0'.repeat(escala));

function euros(unidades, escala) {
    const divisor = potenciaDiez(escala - 2);
    const centimos = (unidades + divisor / BigInt(2)) / divisor;
    const cifras = String(centimos).padStart(3, '0');
    const entero = cifras.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return entero + ',' + cifras.slice(-2) + ' €';
}

export function resumenMovimientos(tipo, movimientos) {
    const importes = movimientos.map(dato => importe(tipo, dato));
    const escala = importes.reduce((max, valor) => Math.max(max, valor.escala), 2);
    let total = BigInt(0);
    const filas = importes.map(valor => {
        const unidades = valor.unidades * potenciaDiez(escala - valor.escala);
        total += unidades;
        return euros(unidades, escala);
    });
    return { filas, total: euros(total, escala) };
}
