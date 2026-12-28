import { base } from '../../../src/styles/base';
import { reportes } from '../../../src/styles/reportes';
import { View, Text, StyleSheet, Pressable, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { getDesgloseGastosCultivo } from '../../../src/services/reportesEconomicosServices';
import PGraficaDesgloseGastos from '../Graficas/PGraficaDesgloseGastos';
import PListadoDesgloseGastos from '../PListadoDesgloseGastos';


export default function PDetalleCultivo({ route }) {

    const { anioCierre, cultivo = [] } = route.params ?? {};


    const [desgloseGastos, setDesgloseGastos] = useState({
        salarios: 0,
        activos: 0,
        productos: 0
    });

    const obtenerDesgloseGastos = async () => {
        try {
            const data = await getDesgloseGastosCultivo(cultivo.codFruta, anioCierre);

            console.log("DESGLOSE CULTIVO BACKEND:", data);

            setDesgloseGastos(data ?? {
                salarios: 0,
                activos: 0,
                productos: 0
            });

        } catch (error) {
            console.log(
                'Error en la llamada desglose de gastos:',
                error
            );
        }
    };

    useEffect(() => {
        if (cultivo.codFruta != null) {
            obtenerDesgloseGastos();
        }
    }, [cultivo.codFruta, anioCierre]);

    const ingresos = Number(cultivo.ingresos || 0) * 1000;
    const gastos = Number(cultivo.gastos || 0) * 1000;
    const superficie = Number(cultivo.superficie || 0);
    const kgIngreso = Number(cultivo.kgIngreso || 0);
    const beneficio = ingresos - gastos;
    const rendimiento = superficie > 0 ? beneficio / superficie : 0;
    const margen = ingresos > 0 ? (beneficio / ingresos) * 100 : 0;
    const beneficioKg = kgIngreso > 0 ? (beneficio / kgIngreso) : 0;

    const formatearNumero = (valor, decimales = 2) => {
        return new Intl.NumberFormat('es-ES', {
            minimumFractionDigits: decimales,
            maximumFractionDigits: decimales,
        }).format(valor);
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.cards}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>BENEFICIOS</Text>
                    <Text style={styles.cardValue}>{formatearNumero(beneficio)}€</Text>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>RENDIMIENTO (€/hng)</Text>
                    <Text style={styles.cardValue}>{superficie > 0 ? formatearNumero(rendimiento) + ' €' : 'Sin superficie'}</Text>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>BENEFICIOS/KG</Text>
                    <Text style={styles.cardValue}>{kgIngreso > 0 ? formatearNumero(beneficioKg) + '€' : '—'}</Text>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>MARGEN</Text>
                    <Text style={styles.cardValue}>{ingresos > 0 ? formatearNumero(margen) + '%' : '—'}</Text>
                </View>
            </View>

            <Text style={styles.sectionTitle}>ESTRUCTURA DE GASTOS</Text>
            <View style={reportes.cabeceraCentrada}>
                <View style={styles.cardGrafica}>
                    <PGraficaDesgloseGastos desgloseGastos={desgloseGastos} />
                </View>
            </View>

            <PListadoDesgloseGastos desgloseGastos={desgloseGastos} />

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantalla,
    cards: reportes.cards,
    card: reportes.card,
    cardTitle: reportes.cardTitle,
    cardValue: reportes.cardValue,
    sectionTitle: reportes.sectionTitle,
    grafica: reportes.graficaResumen,
    cardGrafica: reportes.tarjetaResumen,
    tag: reportes.etiquetaAmarilla,
    tag: reportes.etiquetaClara,

    tagText: reportes.tagText,
    tagV: reportes.etiquetaVerde,
})