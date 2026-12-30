import { ajustarBarras, alturaBarras } from '../../../src/utils/graficasBarras';
import { LabelLayout } from 'echarts/features';
import { base } from '../../../src/styles/base';
import { desglose } from '../../../src/styles/desglose';
import { graficas } from '../../../src/styles/graficas';
import { coloresGrafica } from '../../../src/styles/commonStyles';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import SvgChart, { SVGRenderer } from '@wuba/react-native-echarts/svgChart';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { getGraficaCultivos } from '../../../src/services/reportesEconomicosServices';

echarts.use([SVGRenderer, BarChart, GridComponent, LabelLayout]);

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

    const opciones = useMemo(() => ajustarBarras(ancho, altura, {
        animation: true,
        animationDuration: 600,
        xAxis: {
            type: 'value',
            min: 0,
            max: maxEje,
            interval: maxEje / 2,
            axisLine: {
                show: true,
                lineStyle: { color: coloresGrafica.eje },
            },
            axisTick: { show: false },
            axisLabel: {
                color: coloresGrafica.etiqueta,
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
                color: coloresGrafica.etiqueta,
                fontSize: 10,
                overflow: 'truncate',
                margin: 8,
            },
        },
        series: [
            {
                name: 'Ingresos',
                type: 'bar',
                data: datos.map(cultivo => cultivo.ingresos),
                itemStyle: { color: coloresGrafica.ingresos },
                label: {
                    show: true,
                    color: coloresGrafica.valor,
                    fontSize: 9,
                    formatter: ({ value }) =>
                        Number(value) !== 0 ? formatearImporte(value) : '',
                },
            },
            {
                name: 'Gastos',
                type: 'bar',
                data: datos.map(cultivo => cultivo.gastos),
                itemStyle: { color: coloresGrafica.gastos },
                label: {
                    show: true,
                    color: coloresGrafica.valor,
                    fontSize: 9,
                    formatter: ({ value }) =>
                        Number(value) !== 0 ? formatearImporte(value) : '',
                },
            },
        ],
    }), [ancho, altura, datos, maxEje]);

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

export default function PGraficaCultivos({ anioCierre }) {
    const navigation = useNavigation();
    const [graficaCultivos, setGraficaCultivos] = useState([]);
    const [anchoGrafica, setAnchoGrafica] = useState(0);

    const alturaGrafica = alturaBarras(anchoGrafica, graficaCultivos.length, true);

    useEffect(() => {
        let activo = true;

        const obtenerGraficaCultivos = async () => {
            try {
                const data = await getGraficaCultivos(anioCierre);
                const list = Object.values(data ?? {});

                const chartData = list.map(cultivo => ({
                    codFruta: cultivo.codFruta,
                    nomFruta: cultivo.nomFruta ?? `Cultivo ${cultivo.codFruta}`,
                    superficie: Number(cultivo.superficie ?? 0),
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
    }, [anioCierre]);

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
                { anioCierre, cultivos: graficaCultivos }
            )}>
            <View style={styles.contenedor}>
                <View style={styles.cardGrafica}>
                    <View style={styles.cabecera}>
                        <Text style={styles.titulo}>Rendimiento por cultivo</Text>
                        <View style={styles.leyenda}>
                            <View style={styles.leyendaItem}>
                                <View style={[
                                    styles.cuadroLeyenda,
                                    { backgroundColor: coloresGrafica.ingresos },
                                ]} />
                                <Text style={styles.textoLeyenda}>Ingresos</Text>
                            </View>
                            <View style={styles.leyendaItem}>
                                <View style={[
                                    styles.cuadroLeyenda,
                                    { backgroundColor: coloresGrafica.gastos },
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
    contenedor: graficas.contenedor,
    cardGrafica: graficas.cardGrafica,
    cabecera: graficas.cabecera,
    titulo: graficas.titulo,
    leyenda: desglose.leyenda,
    leyendaItem: base.leyendaElemento,
    cuadroLeyenda: desglose.cuadroLeyenda,
    textoLeyenda: desglose.textoLeyenda,
    grafica: graficas.grafica,
    pieGrafica: desglose.pieGrafica,
    sinDatos: graficas.sinDatos,
    sinDatosTitulo: graficas.sinDatosTitulo,
    sinDatosTexto: graficas.sinDatosTexto,
});