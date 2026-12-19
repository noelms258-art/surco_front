import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { getGraficaCultivos } from '../../../src/services/reportesEconomicosServices';

echarts.use([SVGRenderer, BarChart, GridComponent]);

const COLOR_INGRESOS = '#356B3D';
const COLOR_GASTOS = '#C39A69';
const MIN_CULTIVOS_VISUALES = 5;
const ALTO_POR_CULTIVO = 34;

const calcularEje = (datos) => {
    if (!datos.length) {
        return { maxEje: 10, ticks: [0, 5, 10] };
    }

    const valores = datos
        .flatMap(cultivo => [Number(cultivo.ingresos), Number(cultivo.gastos)])
        .filter(Number.isFinite);

    const maxValor = valores.length ? Math.max(...valores) : 0;

    if (maxValor <= 0) {
        return { maxEje: 10, ticks: [0, 5, 10] };
    }

    const mitad = maxValor / 2;
    const magnitud = Math.pow(10, Math.floor(Math.log10(mitad)));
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

const formatearImporte = (valor) =>
    Number(valor).toLocaleString('es-ES', {
        maximumFractionDigits: 2,
    });

function GraficaBarrasCultivos({ datos, ancho, altura, maxEje }) {
    const chartRef = useRef(null);

    const opciones = useMemo(() => ({
        animation: true,
        animationDuration: 600,
        grid: {
            top: 10,
            bottom: 25,
            left: 115,
            right: 42,
            containLabel: false,
        },
        xAxis: {
            type: 'value',
            min: 0,
            max: maxEje,
            interval: maxEje / 2,
            axisLine: {
                show: true,
                lineStyle: { color: '#EEE9E1' },
            },
            axisTick: { show: false },
            axisLabel: {
                color: '#9A978F',
                fontSize: 10,
                formatter: (valor) => {
                    if (maxEje < 0.1) {
                        return Number(valor).toLocaleString('es-ES', {
                            maximumFractionDigits: 3,
                        });
                    }
                    if (maxEje < 1) {
                        return Number(valor).toLocaleString('es-ES', {
                            maximumFractionDigits: 2,
                        });
                    }
                    return String(Math.round(Number(valor)));
                },
            },
            splitLine: { show: false },
        },
        yAxis: {
            type: 'category',
            inverse: true,
            data: datos.map(cultivo => cultivo.nomFruta),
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
                name: 'Ingresos',
                type: 'bar',
                data: datos.map(cultivo => cultivo.ingresos),
                barWidth: 8,
                barGap: '15%',
                barCategoryGap: '35%',
                itemStyle: { color: COLOR_INGRESOS },
                label: {
                    show: true,
                    position: 'right',
                    distance: 3,
                    color: '#77736D',
                    fontSize: 9,
                    formatter: ({ value }) =>
                        Number(value) !== 0 ? formatearImporte(value) : '',
                },
            },
            {
                name: 'Gastos',
                type: 'bar',
                data: datos.map(cultivo => cultivo.gastos),
                barWidth: 8,
                itemStyle: { color: COLOR_GASTOS },
                label: {
                    show: true,
                    position: 'right',
                    distance: 3,
                    color: '#77736D',
                    fontSize: 9,
                    formatter: ({ value }) =>
                        Number(value) !== 0 ? formatearImporte(value) : '',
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

        return () => chart.dispose();
    }, [opciones, ancho, altura]);

    if (ancho <= 0) return null;
    return <SvgChart ref={chartRef} />;
}

export default function PGraficaCultivos() {
    const navigation = useNavigation();
    const [graficaCultivos, setGraficaCultivos] = useState([]);
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const numeroCultivosVisuales = Math.max(
        graficaCultivos.length,
        MIN_CULTIVOS_VISUALES
    );
    const alturaGrafica = numeroCultivosVisuales * ALTO_POR_CULTIVO;

    useEffect(() => {
        let activo = true;

        const obtenerGraficaCultivos = async () => {
            try {
                const data = await getGraficaCultivos();
                const list = Object.values(data ?? {});

                const chartData = list.map(cultivo => ({
                    codFruta: cultivo.codFruta,
                    nomFruta: cultivo.nomFruta ?? `Cultivo ${cultivo.codFruta}`,
                    kgIngreso: Number(cultivo.kgIngreso ?? 0),
                    ingresos: Number(cultivo.ingresos ?? 0) / 1000,
                    gastos: Number(cultivo.gastos ?? 0) / 1000,
                }));

                console.log('CHART DATA CULTIVOS:', chartData);
                if (activo) setGraficaCultivos(chartData);
            } catch (error) {
                console.log('Error en la llamada grafica cultivos:', error);
            }
        };

        obtenerGraficaCultivos();
        return () => { activo = false; };
    }, []);

    const { maxEje } = useMemo(
        () => calcularEje(graficaCultivos),
        [graficaCultivos]
    );

    const hayDatosEconomicos = graficaCultivos.some(
        cultivo => cultivo.ingresos > 0 || cultivo.gastos > 0
    );

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate(
                'Detalle cultivos',
                { cultivos: graficaCultivos }
            )}>
            <View style={styles.contenedor}>
                <View style={styles.cardGrafica}>
                    <View style={styles.cabecera}>
                        <Text style={styles.titulo}>Rendimiento por cultivo</Text>
                        <View style={styles.leyenda}>
                            <View style={styles.leyendaItem}>
                                <View style={[
                                    styles.cuadroLeyenda,
                                    { backgroundColor: COLOR_INGRESOS },
                                ]} />
                                <Text style={styles.textoLeyenda}>Ingresos</Text>
                            </View>
                            <View style={styles.leyendaItem}>
                                <View style={[
                                    styles.cuadroLeyenda,
                                    { backgroundColor: COLOR_GASTOS },
                                ]} />
                                <Text style={styles.textoLeyenda}>Gastos</Text>
                            </View>
                        </View>
                    </View>

                    <View
                        style={[styles.grafica, { height: alturaGrafica }]}
                        onLayout={event => {
                            const ancho = event.nativeEvent.layout.width;
                            setAnchoGrafica(ancho);
                        }}>
                        {hayDatosEconomicos ? (
                            <GraficaBarrasCultivos
                                datos={graficaCultivos}
                                ancho={anchoGrafica}
                                altura={alturaGrafica}
                                maxEje={maxEje}/>
                        ) : (
                            <View style={styles.sinDatos}>
                                <Text style={styles.sinDatosTitulo}>
                                    No hay datos económicos por cultivo
                                </Text>
                                <Text style={styles.sinDatosTexto}>
                                    Los ingresos y gastos aparecerán aquí
                                    cuando haya movimientos registrados.
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.pieGrafica}>
                        Importe en miles de € por cultivo
                    </Text>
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