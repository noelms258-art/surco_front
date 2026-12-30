const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));

const superior = 8;
const inferior = 26;

export function alturaBarras(ancho, cantidad, doble = false) {
    const fila = limitar(Math.round(ancho / 10), 30, 42) + (doble ? 8 : 0);
    return Math.max(150, superior + inferior + cantidad * fila);
}

export function ajustarBarras(ancho, altura, { xAxis, yAxis, series, ...resto }) {
    const doble = series.length > 1;
    const paso = (altura - superior - inferior) / Math.max(1, yAxis.data.length);
    const grosor = doble
        ? limitar(Math.round(paso * 0.32), 11, 18)
        : limitar(Math.round(paso * 0.45), 12, 24);

    // Medir el texto ya formateado, incluidos signo, decimales y porcentaje.
    let caracteres = 0;
    for (const serie of series) {
        for (const dato of serie.data) {
            const value = dato?.value ?? dato;
            caracteres = Math.max(caracteres, serie.label.formatter({ value }).length);
        }
    }
    const fuente = limitar(Math.floor((ancho * 0.44) / Math.max(1, caracteres * 0.62)), 8, 10);
    const derecha = Math.max(28, Math.ceil(caracteres * fuente * 0.62) + 12);
    const izquierda = Math.min(160, ancho * 0.34, Math.max(36, ancho - derecha - 64));

    return {
        ...resto,
        grid: { top: superior, bottom: inferior, left: izquierda, right: derecha, outerBoundsMode: 'none' },
        xAxis: {
            ...xAxis,
            axisLabel: { ...xAxis.axisLabel, hideOverlap: true, width: Math.min(izquierda, derecha) * 1.8, overflow: 'truncate' },
        },
        yAxis: {
            ...yAxis,
            axisLabel: { ...yAxis.axisLabel, interval: 0, width: Math.max(1, izquierda - 12) },
        },
        series: series.map(serie => ({
            ...serie,
            barWidth: grosor,
            barGap: '25%',
            label: { ...serie.label, position: 'right', fontSize: fuente },
            // Mantener los importes fuera del área de barras incluso con pérdidas.
            labelLayout: () => ({ x: ancho - 3, align: 'right' }),
        })),
    };
}
