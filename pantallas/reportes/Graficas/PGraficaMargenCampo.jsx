import { View, Text, StyleSheet } from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';

echarts.use([SVGRenderer, BarChart, GridComponent]);

const ALTO_POR_CAMPO = 34;
const MIN_CAMPOS_VISUALES = 4;
const COLOR_MARGEN = '#356B3D';

const calcularEje = (datos) => {
    if (!datos.length) {
        return { minEje: 0, maxEje: 10 };
    }

    const valores = datos
        .map(campo => Number(campo.margen))
        .filter(Number.isFinite);

    if (!valores.length) {
        return { minEje: 0, maxEje: 10 };
    }

    const maxValor = Math.max(...valores, 0);
    const minValor = Math.min(...valores, 0);

    const calcularLimite = (valor) => {
        if (valor === 0) return 10;

        const absoluto = Math.abs(valor);
        const magnitud = Math.pow(10, Math.floor(Math.log10(absoluto)));
        const normalizado = absoluto / magnitud;

        let salto;
        if (normalizado <= 1) salto = 1;
        else if (normalizado <= 2) salto = 2;
        else if (normalizado <= 5) salto = 5;
        else salto = 10;

        return salto * magnitud;
    };

    const maxEje = calcularLimite(maxValor);
    return {
        minEje: minValor < 0 ? -calcularLimite(minValor) : 0,
        maxEje,
    };
};

function GraficaBarrasMargen({ datos, ancho, altura, minEje, maxEje }) {
    const chartRef = useRef(null);
    const opciones = useMemo(() => ({
        animation: true,
        animationDuration: 600,
        grid: {
            top: 10,
            bottom: 20,
            left: 115,
            right: 45,
            containLabel: false,
        },
        xAxis: {
            type: 'value',
            min: minEje,
            max: maxEje,
            splitNumber: 2,
            axisLine: {
                show: true,
                onZero: true,
                lineStyle: { color: '#EEE9E1' },
            },
            axisTick: { show: false },
            axisLabel: {
                color: '#9A978F',
                fontSize: 10,
                formatter: value => String(Math.round(Number(value))),
            },
            splitLine: { show: false },
        },
        yAxis: {
            type: 'category',
            inverse: true,
            data: datos.map(campo => campo.nomCampo),
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
                color: '#77736D',
                fontSize: 10,
                width: 105,
                overflow: 'truncate',
                margin: 8,
            },
        },
        series: [
            {
                name: 'Margen',
                type: 'bar',
                barWidth: 8,
                barCategoryGap: '35%',
                data: datos.map(campo => ({
                    value: campo.margen,
                    label: {
                        position: campo.margen < 0 ? 'left' : 'right',
                    },
                })),
                itemStyle: { color: COLOR_MARGEN },
                label: {
                    show: true,
                    distance: 4,
                    color: '#77736D',
                    fontSize: 10,
                    formatter: params => {
                        const valor = Number(params.value);
                        if (!Number.isFinite(valor) || valor === 0) return '';
                        return `${valor.toLocaleString('es-ES', {
                            maximumFractionDigits: 2,
                        })}%`;
                    },
                },
            },
        ],
    }), [datos, minEje, maxEje]);

    useEffect(() => {
        if (!chartRef.current || ancho <= 0) return;

        const chart = echarts.init(chartRef.current, 'light', {
            renderer: 'svg',
            width: ancho,
            height: altura,
        });

        chart.setOption(opciones);
        return () => chart.dispose();
    }, [opciones, ancho, altura]);

    if (ancho <= 0) return null;
    return <SvgChart ref={chartRef} />;
}

export default function PGraficaMargenCampo({ graficaCampos = [] }) {
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const datosMargen = useMemo(() => graficaCampos.map((campo) => {
        const ingresos = Number(campo.ingresos || 0);
        const gastos = Number(campo.gastos || 0);

        const margen = ingresos > 0
            ? ((ingresos - gastos) / ingresos) * 100
            : 0;

        return { ...campo, margen };
    }), [graficaCampos]);

    const numeroCamposVisuales = Math.max(
        datosMargen.length,
        MIN_CAMPOS_VISUALES
    );
    const alturaGrafica = numeroCamposVisuales * ALTO_POR_CAMPO;

    const { minEje, maxEje } = useMemo(
        () => calcularEje(datosMargen),
        [datosMargen]
    );

    const hayDatosEconomicos = datosMargen.some(campo => campo.margen !== 0);

    return (
        <View style={styles.contenedor}>
            <View style={styles.cardGrafica}>
                <View style={styles.cabecera}>
                    <Text style={styles.titulo}></Text>
                </View>

                <View
                    style={[styles.grafica, { height: alturaGrafica }]}
                    onLayout={(event) => {
                        const ancho = event.nativeEvent.layout.width;
                        setAnchoGrafica(anterior =>
                            anterior === ancho ? anterior : ancho
                        );
                    }}>
                    {datosMargen.length > 0 && hayDatosEconomicos ? (
                        <GraficaBarrasMargen
                            datos={datosMargen}
                            ancho={anchoGrafica}
                            altura={alturaGrafica}
                            minEje={minEje}
                            maxEje={maxEje}/>
                    ) : (
                        <View style={styles.sinDatos}>
                            <Text style={styles.sinDatosTitulo}>
                                No hay datos económicos por campo
                            </Text>
                            <Text style={styles.sinDatosTexto}>
                                El margen aparecerá aquí cuando haya movimientos registrados.
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    contenedor: {
        alignItems: 'center',
        paddingBottom: 10,
    },
    cardGrafica: {
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 18,
        padding: 16,
        borderColor: '#e5e2da',
    },
    cabecera: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    titulo: {
        fontSize: 13,
        color: '#444',
    },
    grafica: {
        marginTop: 4,
        width: '100%',
    },
    sinDatos: {
        flex: 1,
        minHeight: 140,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    sinDatosTitulo: {
        fontSize: 13,
        color: '#555',
        marginBottom: 6,
        textAlign: 'center',
    },
    sinDatosTexto: {
        fontSize: 11,
        color: '#99958D',
        textAlign: 'center',
        lineHeight: 16,
    },
});
