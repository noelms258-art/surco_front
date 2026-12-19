export const esPositivo = valor => {
    const texto = String(valor).trim().replace(',', '.');
    return /^([0-9]+([.][0-9]*)?|[.][0-9]+)$/.test(texto)
        && Number.isFinite(Number(texto)) && Number(texto) > 0;
};

// Conservar el dia local del selector incluso cerca de medianoche.
export const fechaMovimiento = fecha =>
    [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()]
        .map(n => String(n).padStart(2, '0')).join('-');
