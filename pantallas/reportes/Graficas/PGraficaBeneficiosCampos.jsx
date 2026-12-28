import { graficas } from '../../../src/styles/graficas';
import { paleta } from '../../../src/styles/paleta';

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

    const maxEje = maxValor === 0 && minValor < 0 ? 0 : calcularLimite(maxValor);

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
                    color: paleta.arena,
                },
            },
            axisTick: {
                show: false,
            },
            axisLabel: {
                color: paleta.grisSuave,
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
            data: datos.map(campo => campo.nombre),
            axisLine: {
                show: false,
            },
            axisTick: {
                show: false,
            },
            axisLabel: {
                color: paleta.grisOscuro,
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
                    itemStyle: campo.beneficio < 0 ? { color: '#B84235' } : undefined,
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
    return <GraficaBeneficios registros={graficaCampos} categoria="campo" />;
}

export function GraficaBeneficios({ registros, categoria }) {
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const [fuentesCargadas] = useFonts({
        Roboto: require('../../../assets/fonts/Roboto-Regular.ttf'),
    });

    const datosBeneficio = useMemo(() => {
        return registros.map(campo => ({
            nombre: categoria === 'cultivo' ? (campo.nomFruta ?? `Cultivo ${campo.codFruta}`) : campo.nomCampo,
            beneficio:
                (Number(campo.ingresos || 0) - Number(campo.gastos || 0)) * 1000,
        }));
    }, [registros, categoria]);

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
                    <Text style={styles.titulo}>Beneficio en euros</Text>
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
                                <Text style={styles.sinDatosTitulo}>No hay datos económicos por {categoria}</Text>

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
    contenedor: graficas.contenedor,
    cardGrafica: graficas.cardGrafica,
    cabecera: graficas.cabecera,
    titulo: graficas.titulo,
    grafica: graficas.grafica,
    sinDatos: graficas.sinDatos,
    sinDatosTitulo: graficas.sinDatosTitulo,
    sinDatosTexto: graficas.sinDatosTexto,
});
