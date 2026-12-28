import { base } from '../../src/styles/base';
import { paleta } from '../../src/styles/paleta';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { useFonts } from 'expo-font';
import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import Svg, { Circle } from 'react-native-svg';
import { getCumplimientoMacros, getCumplimientoProductos, getCumplimientoTotal } from '../../src/services/cumplimientoService';

echarts.use([SVGRenderer, BarChart, GridComponent]);

const ALTURA_GRAFICA = 320;

function GraficaCumplimientoMensual({ datos }) {
    const chartRef = useRef(null);
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const opciones = useMemo(() => ({
        animation: true,
        animationDuration: 550,
        grid: {
            left: 39,
            right: 10,
            top: 20,
            bottom: 29,
            containLabel: false,
        },
        xAxis: {
            type: 'category',
            data: datos.map(item => item.mes),
            axisTick: { show: false },
            axisLine: {
                show: true,
                lineStyle: { color: '#D9D4C9' },
            },
            axisLabel: {
                color: '#777268',
                fontFamily: 'Roboto',
                fontSize: 10,
                interval: 0,
            },
        },
        yAxis: {
            type: 'value',
            min: 0,
            max: 100,
            splitNumber: 5,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
                color: '#777268',
                fontFamily: 'Roboto',
                fontSize: 10,
                formatter: value => `${Math.round(value)}%`,
            },
            splitLine: {
                show: true,
                lineStyle: { color: '#EEECE4', width: 1 },
            },
        },
        series: [
            {
                name: 'Cumplimiento',
                type: 'bar',
                data: datos.map(item => item.cumplimiento),
                barWidth: 8,
                itemStyle: { color: paleta.primario },
            },
            {
                name: 'Objetivo',
                type: 'bar',
                data: datos.map(item => item.objetivo),
                barWidth: 8,
                barGap: '15%',
                itemStyle: { color: '#C49A6C' },
            },
        ],
    }), [datos]);

    useEffect(() => {
        if (!chartRef.current || anchoGrafica <= 0) return;

        const chart = echarts.init(chartRef.current, 'light', {
            renderer: 'svg',
            width: anchoGrafica,
            height: ALTURA_GRAFICA,
        });

        chart.setOption(opciones);

        return () => chart.dispose();
    }, [anchoGrafica, opciones]);

    return (
        <View
            style={styles.chartContainer}
            onLayout={event => {
                const ancho = event.nativeEvent.layout.width;
                setAnchoGrafica(actual =>
                    Math.abs(actual - ancho) > 0.5 ? ancho : actual
                );
            }}>
            {anchoGrafica > 0 && <SvgChart ref={chartRef} />}
        </View>
    );
}

export default function PCumplimientoAbonado({ route }) {

    const [dataGrafica, setDataGrafica] = useState([]);
    const [macrosAnuales, setMacrosAnuales] = useState({});
    const [omitidos, setOmitidos] = useState([]);
    const [vista, setVista] = useState('nutrientes');
    const [productosPendientes, setProductosPendientes] = useState([]);

    const [fuentesCargadas] = useFonts({
        Roboto: require('../../assets/fonts/Roboto-Regular.ttf'),
    });

    const pctMensual = Number(route.params?.pctMensual ?? 0);
    const pctAnual = Number(route.params?.pctAnual ?? 0);
    const mesActual = new Date().toLocaleDateString('es-ES', { month: 'long' });

    const nutrientes = {
        'macroP': 'Fósforo (P)',
        'macroN': 'Nitrógeno (N)',
        'macroK': 'Potasio (K)',
        'macroCa': 'Calcio (Ca)',
        'microFe': 'Hierro (Fe)',
        'microZn': 'Zinc (Zn)',
        'microMn': 'Manganeso (Mn)',
        'microCu': 'Cobre (Cu)'
    };

    const obtenerCumplimiento = async () => {
        try {
            const data = await getCumplimientoTotal(route.params?.codCampo);
            const datosFormateados = [
                ...(data ?? []).map((item) => ({
                    mes: item.mes ? item.mes.slice(0, 3) : '',
                    cumplimiento: item.cumplimiento == null ? null : Number(item.cumplimiento),
                    objetivo: Number(item.objetivo ?? 0),
                })).filter((item) => item.mes !== ''),
            ];
            setDataGrafica(datosFormateados);
        } catch (error) {
            console.log('Error en la llamada obtener Cumplimiento:', error);
        }
    };

    const obtenerCumplimientoMacros = async () => {
        try {
            const data = await getCumplimientoMacros(route.params?.codCampo);
            setOmitidos(data.sinConversion ?? []);
            setMacrosAnuales(data.macros_anuales ?? {});
        } catch (error) {
            console.log('Error en la llamada obtener Cumplimiento:', error);
        }
    };

    const obtenerCumplimientoProductos = async () => {
        try {
            const data = await getCumplimientoProductos(route.params?.codCampo);
            setProductosPendientes(data.productos ?? []);
        } catch (error) {
            console.log('Error en la llamada obtener Cumplimiento:', error);
        }
    };

    const circuloProgreso = (porcentaje, color) => {
        const size = 92;
        const strokeWidth = 8;
        const radio = (size - strokeWidth) / 2;
        const circunferencia = 2 * Math.PI * radio;
        const pct = Math.min(Math.max(porcentaje, 0), 100);
        const offset = circunferencia - (pct / 100) * circunferencia;

        return (
            <View style={styles.circuloContainer}>
                <Svg width={size} height={size}>
                    <Circle cx={size / 2} cy={size / 2} r={radio} stroke="#EEECE4" strokeWidth={strokeWidth} fill="none" />
                    <Circle cx={size / 2} cy={size / 2} r={radio} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={circunferencia} strokeDashoffset={offset} rotation="-90" origin={`${size / 2}, ${size / 2}`} />
                </Svg>
                <Text numberOfLines={1} adjustsFontSizeToFit style={styles.porcentaje}>{pct.toLocaleString('es-ES')}%</Text>
            </View>
        );
    };

    useEffect(() => {
        obtenerCumplimiento();
        obtenerCumplimientoMacros();
        obtenerCumplimientoProductos();
    }, []);

    if (!fuentesCargadas && Platform.OS !== 'web') {
        return (
            <View style={styles.container}>
                <Text>Cargando...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {omitidos.length > 0 && (
                <Text style={styles.textoBarra}>Cálculo parcial de la campaña. Revisa la unidad o densidad de {omitidos.join(', ')}.</Text>
            )}
            <View style={styles.resumenFila}>
                <View style={styles.resumenCard}>
                    <Text style={styles.resumenTitulo}>Mes actual</Text>
                    {circuloProgreso(pctMensual, '#37653A')}
                </View>
                <View style={styles.resumenCard}>
                    <Text style={styles.resumenTitulo}>Acumulado anual</Text>
                    {circuloProgreso(pctAnual, '#F8BE2C')}
                </View>
            </View>

            <Text style={styles.tituloPendiente}>Abonado pendiente · {mesActual}</Text>

            <View style={styles.selectorContainer}>
                <TouchableOpacity style={[styles.selectorBoton, vista === 'productos' && styles.selectorActivo]} onPress={() => setVista('productos')}>
                    <Text style={[styles.selectorTexto, vista === 'productos' && styles.selectorTextoActivo]}>Productos</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.selectorBoton, vista === 'nutrientes' && styles.selectorActivo]} onPress={() => setVista('nutrientes')}>
                    <Text style={[styles.selectorTexto, vista === 'nutrientes' && styles.selectorTextoActivo]}>Nutrientes</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.pendienteCard}>
                {vista === 'nutrientes' && Object.entries(nutrientes)
                    .filter(([key]) => Number(macrosAnuales[key]?.objetivo ?? 0) > 0)
                    .map(([key, nombre], index, array) => {
                        const objetivo = Number(macrosAnuales[key]?.objetivo ?? 0);
                        const cumplimiento = Number(macrosAnuales[key]?.cumplimiento ?? 0);
                        const pendiente = Math.max(objetivo - cumplimiento, 0);
                        const progreso = objetivo > 0 ? Math.min((cumplimiento / objetivo) * 100, 100) : 0;

                        return (
                            <View key={key} style={[styles.elementoPendiente, index === array.length - 1 && styles.elementoFinal]}>
                                <View style={styles.iconoNutriente} />
                                <View style={styles.infoPendiente}>
                                    <View style={styles.nombreFila}>
                                        <Text style={styles.nombreNutriente}>{nombre}</Text>
                                        <Text style={styles.valorNutriente}>{pendiente.toLocaleString('es-ES')} kg</Text>
                                    </View>
                                    <View style={styles.barraFondo}>
                                        <View style={[styles.barraProgreso, { width: `${progreso}%` }]} />
                                    </View>
                                    <View style={styles.datosBarra}>
                                        <Text style={styles.textoBarra}>Aplicado · <Text style={styles.valorBarra}>{cumplimiento.toLocaleString('es-ES')} kg</Text></Text>
                                        <Text style={styles.textoBarra}>Objetivo · <Text style={styles.valorBarra}>{objetivo.toLocaleString('es-ES')} kg</Text></Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })
                }
                {vista === 'productos' && (productosPendientes.length === 0 ? (
                    <View style={styles.sinDatos}>
                        <Text style={styles.sinDatosTexto}>Sin productos planificados este mes</Text>
                    </View>
                ) : (productosPendientes.map((producto, index) => {
                    const objetivo = Number(producto.objetivo ?? 0);
                    const cumplimiento = Number(producto.cumplimiento ?? 0);
                    const pendiente = Math.max(objetivo - cumplimiento, 0);
                    const progreso = objetivo > 0 ? Math.min((cumplimiento / objetivo) * 100, 100) : 0;

                    return (
                        <View key={producto.codProd} style={[styles.elementoPendiente, index === productosPendientes.length - 1 && styles.elementoFinal]}>
                            <View style={styles.iconoNutriente} />
                            <View style={styles.infoPendiente}>
                                <View style={styles.nombreFila}>
                                    <Text style={styles.nombreNutriente}>{producto.nomProd}</Text>
                                    <Text style={styles.valorNutriente}>{pendiente.toLocaleString('es-ES')} {producto.unidad}</Text>
                                </View>
                                <View style={styles.barraFondo}>
                                    <View style={[styles.barraProgreso, { width: `${progreso}%` }]} />
                                </View>
                                <View style={styles.datosBarra}>
                                    <Text style={styles.textoBarra}> Aplicado · <Text style={styles.valorBarra}>{cumplimiento.toLocaleString('es-ES')} {producto.unidad}</Text>
                                    </Text>
                                    <Text style={styles.textoBarra}>Objetivo · <Text style={styles.valorBarra}>{objetivo.toLocaleString('es-ES')} {producto.unidad}</Text>
                                    </Text>
                                </View>
                            </View>
                        </View>
                    );
                })))}
            </View>

            <Text style={styles.tituloGrafica}>Cumplimiento mensual</Text>

            <View style={styles.cardGrafica}>
                <View style={styles.leyenda}>
                    <View style={styles.leyendaElemento}>
                        <View style={[styles.leyendaCuadro, { backgroundColor: paleta.primario }]} />
                        <Text style={styles.leyendaTexto}>Cumplimiento</Text>
                    </View>
                    <View style={styles.leyendaElemento}>
                        <View style={[styles.leyendaCuadro, { backgroundColor: '#C49A6C' }]} />
                        <Text style={styles.leyendaTexto}>Objetivo</Text>
                    </View>
                </View>

                {fuentesCargadas && dataGrafica.length > 0 && (
                    <GraficaCumplimientoMensual datos={dataGrafica} />
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantalla,
    content: {
        paddingHorizontal: 16,
        paddingTop: 17,
        paddingBottom: 40,
    },
    resumenFila: {
        flexDirection: 'row',
        gap: 11,
        marginBottom: 22,
    },
    resumenCard: {
        flex: 1,
        height: 155,
        backgroundColor: paleta.superficie,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: paleta.borde,
        elevation: 2,
        shadowColor: paleta.negro,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    resumenTitulo: {
        fontSize: 13,
        fontWeight: '700',
        color: paleta.primario,
        marginBottom: 5,
    },
    circuloContainer: {
        width: 92,
        height: 92,
        alignItems: 'center',
        justifyContent: 'center',
    },
    porcentaje: {
        position: 'absolute',
        fontSize: 18,
        fontWeight: '800',
        color: paleta.texto,
    },
    tituloPendiente: {
        fontSize: 19,
        fontWeight: '700',
        color: paleta.primario,
        marginBottom: 12,
    },
    selectorContainer: {
        alignSelf: 'center',
        flexDirection: 'row',
        backgroundColor: '#ECE7DB',
        borderRadius: 22,
        padding: 3,
        marginBottom: 13,
    },
    selectorBoton: {
        paddingHorizontal: 22,
        height: 34,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    selectorActivo: {
        backgroundColor: paleta.primario,
    },
    selectorTexto: {
        fontSize: 13,
        color: paleta.secundario,
    },
    selectorTextoActivo: base.textoActivo,
    pendienteCard: {
        backgroundColor: paleta.superficie,
        borderRadius: 17,
        paddingHorizontal: 15,
        paddingVertical: 7,
        borderWidth: 1,
        borderColor: paleta.borde,
        elevation: 2,
        shadowColor: paleta.negro,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    elementoPendiente: {
        minHeight: 77,
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#EEE8DC',
    },
    elementoFinal: base.ultimaFila,
    iconoNutriente: {
        width: 43,
        height: 43,
        borderRadius: 11,
        backgroundColor: paleta.primario,
        marginRight: 13,
    },
    infoPendiente: base.flexible,
    nombreFila: base.cabeceraFila,
    nombreNutriente: {
        flex: 1,
        fontSize: 14,
        color: paleta.texto,
        marginRight: 10,
    },
    valorNutriente: base.textoDestacado,
    barraFondo: {
        width: '100%',
        height: 9,
        backgroundColor: '#EEEAE1',
        borderRadius: 6,
        overflow: 'hidden',
    },
    barraProgreso: {
        height: '100%',
        backgroundColor: '#F8BE2C',
        borderRadius: 6,
    },
    sinDatos: {
        minHeight: 100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sinDatosTexto: {
        fontSize: 13,
        color: paleta.secundario,
    },
    tituloGrafica: {
        fontSize: 19,
        fontWeight: '700',
        color: paleta.primario,
        marginTop: 27,
        marginBottom: 12,
    },
    cardGrafica: {
        backgroundColor: paleta.superficie,
        borderRadius: 18,
        paddingHorizontal: 12,
        paddingTop: 14,
        paddingBottom: 16,
        borderWidth: 1,
        borderColor: paleta.borde,
        elevation: 2,
        shadowColor: paleta.negro,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    leyenda: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 14,
        marginRight: 8,
        marginBottom: 4,
    },
    leyendaElemento: base.leyendaElemento,
    leyendaCuadro: {
        width: 8,
        height: 8,
        borderRadius: 2,
    },
    leyendaTexto: {
        fontSize: 10,
        color: paleta.secundario,
    },
    chartContainer: {
        height: 320,
    },
});