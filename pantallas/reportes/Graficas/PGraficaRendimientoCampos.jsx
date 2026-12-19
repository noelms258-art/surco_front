import { View, Text, StyleSheet } from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFonts } from 'expo-font';

import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';

echarts.use([SVGRenderer, BarChart, GridComponent]);

const COLOR_RENDIMIENTO = '#356B3D';
const ALTO_POR_CAMPO = 34;
const MIN_CAMPOS_VISUALES = 4;
const CAMPOS_VACIOS = [];

const formatearNumero = (valor) =>
    Number(valor).toLocaleString('es-ES', {
        maximumFractionDigits: 2,
    });

const calcularLimite = (valor) => {
    if (valor === 0) return 10;

    const absoluto = Math.abs(valor);
    const magnitud = Math.pow(10, Math.floor(Math.log10(absoluto)));
    const normalizado = absoluto / magnitud;

    let salto;
    if (normalizado <= 1) {
        salto = 1;
    } else if (normalizado <= 2) {
        salto = 2;
    } else if (normalizado <= 5) {
        salto = 5;
    } else {
        salto = 10;
    }

    return salto * magnitud;
};

const calcularEje = (datos) => {
    const valores = datos
        .map(campo => Number(campo.rendimiento))
        .filter(Number.isFinite);

    if (!valores.length) {
        return { minEje: 0, maxEje: 10 };
    }

    const maxValor = Math.max(...valores, 0);
    const minValor = Math.min(...valores, 0);
    const maxEje = calcularLimite(maxValor);

    return {
        minEje: minValor < 0 ? -calcularLimite(minValor) : 0,
        maxEje,
    };
};

function GraficaBarrasRendimiento({ datos, ancho, altura, minEje, maxEje }) {
    const chartRef = useRef(null);
    const opciones = useMemo(() => ({
        animation: true,
        animationDuration: 600,

        grid: {
            top: 10,
            bottom: 24,
            left: 115,
            right: 50,
            containLabel: false,
        },
        xAxis: {
            type: 'value',
            min: minEje,
            max: maxEje,
            splitNumber: 2,
            axisLine: {
                show: true,
                lineStyle: { color: '#EEE9E1' },
            },
            axisTick: { show: false },
            axisLabel: {
                color: '#9A978F',
                fontSize: 10,
                fontFamily: 'Roboto',
                formatter: valor => formatearNumero(valor),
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
                fontFamily: 'Roboto',
                width: 105,
                overflow: 'truncate',
                margin: 8,
            },
        },
        series: [
            {
                name: 'Rendimiento',
                type: 'bar',
                barWidth: 8,
                data: datos.map(campo => ({
                    value: campo.rendimiento,
                    label: {
                        position: campo.rendimiento < 0 ? 'left' : 'right',
                    },
                })),
                itemStyle: { color: COLOR_RENDIMIENTO },
                label: {
                    show: true,
                    distance: 4,
                    color: '#77736D',
                    fontSize: 10,
                    fontFamily: 'Roboto',
                    formatter: params => {
                        const valor = Number(params.value);
                        return Number.isFinite(valor) && valor !== 0
                            ? formatearNumero(valor)
                            : '';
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

export default function PGraficaRendimientoCampos({ graficaCampos = CAMPOS_VACIOS }) {
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const [fuentesCargadas] = useFonts({
        Roboto: require('../../../assets/fonts/Roboto-Regular.ttf'),
    });

    const datosRendimiento = useMemo(() => graficaCampos.map(campo => {
        const ingresos = Number(campo.ingresos ?? 0);
        const gastos = Number(campo.gastos ?? 0);
        const superficie = Number(campo.superficie ?? 0);

        const rendimiento = ingresos > 0 && superficie > 0
            ? (ingresos - gastos) / superficie
            : 0;

        return {
            ...campo,
            rendimiento: Number.isFinite(rendimiento) ? rendimiento : 0,
        };
    }), [graficaCampos]);

    const numeroCamposVisuales = Math.max(
        datosRendimiento.length,
        MIN_CAMPOS_VISUALES
    );
    const alturaGrafica = numeroCamposVisuales * ALTO_POR_CAMPO;
    const { minEje, maxEje } = useMemo(
        () => calcularEje(datosRendimiento),
        [datosRendimiento]
    );
    const hayDatosEconomicos = datosRendimiento.some(campo => campo.rendimiento !== 0);

    return (
        <View style={styles.contenedor}>
            <View style={styles.cardGrafica}>
                <View style={styles.cabecera}>
                    <Text style={styles.titulo}>{''}</Text>
                </View>

                <View
                    style={[styles.grafica, { height: alturaGrafica }]}
                    onLayout={event => {
                        setAnchoGrafica(event.nativeEvent.layout.width);
                    }}>
                    {fuentesCargadas && (
                        hayDatosEconomicos ? (
                            <GraficaBarrasRendimiento
                                datos={datosRendimiento}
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
                                    El rendimiento aparecerá aquí cuando haya movimientos registrados.
                                </Text>
                            </View>
                        )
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