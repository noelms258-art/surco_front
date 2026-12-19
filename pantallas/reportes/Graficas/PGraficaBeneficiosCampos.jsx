
import { View, Text, StyleSheet } from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFonts } from 'expo-font';

import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';

echarts.use([
    SVGRenderer,
    BarChart,
    GridComponent,
]);

const COLOR_BENEFICIO = '#356B3D';

const ALTO_POR_CAMPO = 34;
const MIN_CAMPOS_VISUALES = 4;

const calcularEje = (datos) => {
    if (!datos.length) {
        return { minEje: 0, maxEje: 10 };
    }

    const valores = datos
        .map(campo => Number(campo.beneficio))
        .filter(Number.isFinite);

    if (!valores.length) {
        return { minEje: 0, maxEje: 10 };
    }

    const maxValor = Math.max(...valores, 0);
    const minValor = Math.min(...valores, 0);

    const calcularLimite = (valor) => {
        if (valor === 0) return 10;

        const absoluto = Math.abs(valor);

        const magnitud = Math.pow(
            10,
            Math.floor(Math.log10(absoluto))
        );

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

    const maxEje = calcularLimite(maxValor);

    if (minValor < 0) {
        return {
            minEje: -calcularLimite(minValor),
            maxEje,
        };
    }

    return {
        minEje: 0,
        maxEje,
    };
};

function GraficaBarrasBeneficios({
    datos,
    ancho,
    altura,
    minEje,
    maxEje,
}) {
    const chartRef = useRef(null);

    const opciones = useMemo(() => ({
        animation: true,
        animationDuration: 600,
        grid: {
            top: 10,
            bottom: 22,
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
                lineStyle: {
                    color: '#EEE9E1',
                },
            },
            axisTick: {
                show: false,
            },
            axisLabel: {
                color: '#9A978F',
                fontSize: 10,
                fontFamily: 'Roboto',
                formatter: value =>
                    String(Math.round(Number(value))),
            },
            splitLine: {
                show: false,
            },
        },
        yAxis: {
            type: 'category',
            inverse: true,
            data: datos.map(campo => campo.nomCampo),
            axisLine: {
                show: false,
            },
            axisTick: {
                show: false,
            },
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
                name: 'Beneficio',
                type: 'bar',
                barWidth: 8,
                data: datos.map(campo => ({
                    value: campo.beneficio,
                    label: {
                        position:
                            campo.beneficio < 0
                                ? 'left'
                                : 'right',
                    },
                })),

                itemStyle: {
                    color: COLOR_BENEFICIO,
                },

                label: {
                    show: true,
                    distance: 4,
                    color: '#444444',
                    fontSize: 10,
                    fontFamily: 'Roboto',

                    formatter: params => {
                        const valor = Number(params.value);

                        if (!Number.isFinite(valor)) return '';

                        return valor.toLocaleString('es-ES', {
                            maximumFractionDigits: 2,
                        });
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

        return () => {
            chart.dispose();
        };
    }, [opciones, ancho, altura]);

    if (ancho <= 0) return null;

    return <SvgChart ref={chartRef} />;
}

export default function PGraficaBeneficiosCampos({
    graficaCampos = [],
}) {
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const [fuentesCargadas] = useFonts({
        Roboto: require('../../../assets/fonts/Roboto-Regular.ttf'),
    });

    const datosBeneficio = useMemo(() => {
        return graficaCampos.map(campo => ({
            ...campo,
            beneficio:
                Number(campo.ingresos || 0) -
                Number(campo.gastos || 0),
        }));
    }, [graficaCampos]);

    const numeroCamposVisuales = Math.max(
        datosBeneficio.length,
        MIN_CAMPOS_VISUALES
    );

    const alturaGrafica = numeroCamposVisuales * ALTO_POR_CAMPO;

    const { minEje, maxEje } = useMemo(
        () => calcularEje(datosBeneficio),
        [datosBeneficio]
    );

    const hayDatosEconomicos = datosBeneficio.some(
        campo => campo.beneficio !== 0
    );

    return (
        <View style={styles.contenedor}>
            <View style={styles.cardGrafica}>

                <View style={styles.cabecera}>
                    <Text style={styles.titulo}>Beneficio en miles</Text>
                </View>
                <View
                    style={[
                        styles.grafica,
                        { height: alturaGrafica },
                    ]}
                    onLayout={event => {
                        const ancho =
                            event.nativeEvent.layout.width;

                        setAnchoGrafica(ancho);
                    }}>
                    {fuentesCargadas && (
                        hayDatosEconomicos ? (
                            <GraficaBarrasBeneficios
                                datos={datosBeneficio}
                                ancho={anchoGrafica}
                                altura={alturaGrafica}
                                minEje={minEje}
                                maxEje={maxEje}/>
                        ) : (
                            <View style={styles.sinDatos}>
                                <Text style={styles.sinDatosTitulo}>No hay datos económicos por campo</Text>

                                <Text style={styles.sinDatosTexto}>
                                    Los ingresos y gastos aparecerán aquí
                                    cuando haya movimientos registrados.
                                </Text>
                            </View>
                        ))}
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
