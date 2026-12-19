import { View, Text, StyleSheet, TouchableOpacity,} from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { getGraficaCampos } from '../../../src/services/reportesEconomicosServices';

echarts.use([
    SVGRenderer,
    BarChart,
    GridComponent,
]);

const MIN_CAMPOS_VISUALES = 5;
const ALTO_POR_CAMPO = 34;

const COLOR_INGRESOS = '#356B3D';
const COLOR_GASTOS = '#C39A69';

const calcularEje = (datos) => {
    if (!datos.length) {
        return { maxEje: 10, ticks: [0, 5, 10] };
    }

    const valores = datos
        .flatMap(campo => [
            Number(campo.ingresos),
            Number(campo.gastos),
        ])
        .filter(Number.isFinite);

    const maxValor = valores.length
        ? Math.max(...valores)
        : 0;

    if (maxValor <= 0) {
        return { maxEje: 10, ticks: [0, 5, 10] };
    }

    const mitad = maxValor / 2;

    const magnitud = Math.pow(
        10,
        Math.floor(Math.log10(mitad))
    );

    const normalizado = mitad / magnitud;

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

    salto *= magnitud;

    const maxEje = salto * 2;

    return {
        maxEje,
        ticks: [0, salto, maxEje],
    };
};

function GraficaBarrasCampos({
    datos,
    altura,
    ancho,
    maxEje,
}) {
    const chartRef = useRef(null);

    const opciones = useMemo(() => ({
        animation: true,
        animationDuration: 600,

        grid: {
            top: 10,
            bottom: 25,
            left: 115,
            right: 32,
            containLabel: false,
        },

        xAxis: {
            type: 'value',
            min: 0,
            max: maxEje,
            interval: maxEje / 2,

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
                formatter: value => {
                    return String(Math.round(value));
                },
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
                width: 105,
                overflow: 'truncate',
                margin: 8,
            },
        },
        series: [
            {
                name: 'Ingresos',
                type: 'bar',
                data: datos.map(campo => campo.ingresos),
                barWidth: 8,
                barGap: '15%',
                barCategoryGap: '35%',
                itemStyle: {
                    color: COLOR_INGRESOS,
                },
                label: {
                    show: true,
                    position: 'right',
                    distance: 3,
                    color: '#77736D',
                    fontSize: 9,
                    formatter: params => params.value > 0 ? String(Number(params.value.toFixed(1))) : '',
                },
            },
            {
                name: 'Gastos',
                type: 'bar',
                data: datos.map(campo => campo.gastos),
                barWidth: 8,
                itemStyle: {
                    color: COLOR_GASTOS,
                },
                label: {
                    show: true,
                    position: 'right',
                    distance: 3,
                    color: '#77736D',
                    fontSize: 9,
                    formatter: params => params.value > 0 ? String(Number(params.value.toFixed(1))): '',
                },
            },
        ],
    }), [datos, maxEje]);

    useEffect(() => {
        if (!chartRef.current || ancho <= 0) return;

        const chart = echarts.init(chartRef.current, 'light', {
            renderer: 'svg',
            width: ancho,
            height: altura,
        });

        chart.setOption(opciones);

        return () => {chart.dispose()};
    }, [opciones, ancho, altura]);

    if (ancho <= 0) return null;

    return <SvgChart ref={chartRef} />;
}

export default function PGraficaCampos() {
    const navigation = useNavigation();

    const [graficaCampos, setGraficaCampos] = useState([]);
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const numeroCamposVisuales = Math.max(
        graficaCampos.length,
        MIN_CAMPOS_VISUALES
    );

    const alturaGrafica = numeroCamposVisuales * ALTO_POR_CAMPO;

    const obtenerGraficaCampos = async () => {
        try {
            const data = await getGraficaCampos();
            const list = Object.values(data ?? {});

            const chartData = list.map(campo => ({
                campo: String(campo.codCampo),
                nomCampo: campo.nomCampo ?? `Campo ${campo.codCampo}`,
                superficie: Number(campo.superficie ?? 0),
                kgIngreso: Number(campo.kgIngreso ?? 0),
                ingresos: Number(campo.ingresos ?? 0) / 1000,
                gastos: Number(campo.gastos ?? 0) / 1000,
            }));

            console.log('CHART DATA CAMPOS:', chartData);

            setGraficaCampos(chartData);
        } catch (error) {
            console.log('Error en la llamada grafica campos:', error);
        }
    };

    useEffect(() => {
        obtenerGraficaCampos();
    }, []);

    const { maxEje } = calcularEje(graficaCampos);

    const hayDatosEconomicos = graficaCampos.some(
        campo => campo.ingresos > 0 || campo.gastos > 0
    );

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() =>
                navigation.navigate('Detalle campos', {
                    campos: graficaCampos,
                })
            }>
            <View style={styles.contenedor}>
                <View style={styles.cardGrafica}>

                    <View style={styles.cabecera}>
                        <Text style={styles.titulo}>
                            Rendimiento por campo
                        </Text>

                        <View style={styles.leyenda}>
                            <View style={styles.leyendaItem}>
                                <View
                                    style={[
                                        styles.cuadroLeyenda,
                                        {
                                            backgroundColor:
                                                COLOR_INGRESOS,
                                        },
                                    ]}/>
                                <Text style={styles.textoLeyenda}>Ingresos</Text>
                            </View>

                            <View style={styles.leyendaItem}>
                                <View
                                    style={[
                                        styles.cuadroLeyenda,
                                        {
                                            backgroundColor:
                                                COLOR_GASTOS,
                                        },
                                    ]}/>
                                <Text style={styles.textoLeyenda}>Gastos</Text>
                            </View>
                        </View>
                    </View>

                    <View
                        style={[
                            styles.grafica,
                            { height: alturaGrafica },
                        ]}
                        onLayout={event => {
                            const ancho = event.nativeEvent.layout.width;
                            setAnchoGrafica(ancho);
                        }}>
                        {graficaCampos.length > 0 && (
                            hayDatosEconomicos ? (
                                <GraficaBarrasCampos
                                    datos={graficaCampos}
                                    altura={alturaGrafica}
                                    ancho={anchoGrafica}
                                    maxEje={maxEje}/>
                            ) : (
                                <View style={styles.sinDatos}>
                                    <Text style={styles.sinDatosTitulo}>
                                        No hay datos económicos por campo
                                    </Text>

                                    <Text style={styles.sinDatosTexto}>
                                        Los ingresos y gastos aparecerán aquí
                                        cuando haya movimientos registrados.
                                    </Text>
                                </View>
                            ))}
                    </View>

                    <Text style={styles.pieGrafica}>Importe en miles de € por campo </Text>
                </View>
            </View>
        </TouchableOpacity>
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
    leyenda: {
        flexDirection: 'row',
        gap: 10,
    },
    leyendaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    cuadroLeyenda: {
        width: 9,
        height: 9,
        borderRadius: 2,
    },
    textoLeyenda: {
        fontSize: 10,
        color: '#77736D',
    },
    grafica: {
        marginTop: 4,
        width: '100%',
    },
    pieGrafica: {
        marginTop: 4,
        fontSize: 12,
        fontStyle: 'italic',
        color: '#99958D',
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
