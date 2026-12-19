import { base } from '../../src/styles/base';
import { reportes } from '../../src/styles/reportes';
import { View, Text, StyleSheet, Pressable, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { getIngresosTotales, getGastosTotales } from '../../src/services/reportesEconomicosServices';
import PGraficaCampos from './Graficas/PGraficaCampos';
import PGraficaCultivos from './Graficas/PGraficaCultivos';


export default function PReportesEconomicos({ navigation }) {

    const [ingresoTotal, setIngresoTotal] = useState("");
    const [gastoTotal, setGastoTotal] = useState("");

    const [graficaCultivo, setGraficaCultivo] = useState([]);

    const obtenerIngresoTotal = async () => {
        try {
            const data = await getIngresosTotales();
            setIngresoTotal(data[0].ingresoTotal)
        } catch (error) {
            console.log('Error en la llamada ingresos totales:', error)
        }
    }

    const obtenerGastosTotales = async () => {
        try {
            const data = await getGastosTotales();
            setGastoTotal(data[0].gastosTotales)
        } catch (error) {
            console.log('Error en la llamada gastos totales:', error)
        }
    }

    useEffect(() => {
        obtenerIngresoTotal();
    }, []);

    useEffect(() => {
        obtenerGastosTotales();
    }, []);

    return (
        <ScrollView style={styles.container}>
            <View style={styles.cards}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>INGRESOS TOTALES</Text>
                    <Text style={styles.cardValue}>{Number(ingresoTotal).toLocaleString('es-ES', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}€</Text>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>GASTOS TOTALES</Text>
                    <Text style={styles.cardValue}>{Number(gastoTotal).toLocaleString('es-ES', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}€</Text>
                    <View style={styles.tag}>
                        <Text style={styles.tagText}>incl. impuestos</Text>
                    </View>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>BENEFICIOS TOTALES</Text>
                    <Text style={styles.cardValue}>{Number(ingresoTotal - gastoTotal).toLocaleString('es-ES', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}€</Text>
                </View>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>MARGEN</Text>
                    <Text style={styles.cardValue}>{Math.trunc(((ingresoTotal - gastoTotal) / ingresoTotal) * 100)}%</Text>
                    <View style={styles.tagV}>
                        <Text style={styles.tagText}>sobre ingresos</Text>
                    </View>
                </View>
            </View>

            <Text style={styles.sectionTitle}>RENDIMIENTO POR CAMPO</Text>
            <View style={reportes.cabeceraCentrada}>
                    <View style={styles.cardGrafica}>
                        <PGraficaCampos style={styles.graficaCampo} />
                    </View>
            </View>

            <Text style={styles.sectionTitle}>RENDIMIENTO POR CULTIVO</Text>
            <View style={reportes.cabeceraCentrada}>
                    <View style={styles.cardGrafica}>
                        <PGraficaCultivos style={styles.graficaCultivo} />
                    </View>
            </View>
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