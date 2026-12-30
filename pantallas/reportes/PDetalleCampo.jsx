import ResumenEconomico from '../../src/components/ResumenEconomico';
import { base } from '../../src/styles/base';
import { reportes } from '../../src/styles/reportes';
import { View, Text, StyleSheet, Pressable, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { getDesgloseGastos } from '../../src/services/reportesEconomicosServices';
import PGraficaDesgloseGastos from './Graficas/PGraficaDesgloseGastos';
import PListadoDesgloseGastos from './PListadoDesgloseGastos';


export default function PDetalleCampo({ route }) {

    const { anioCierre, campo = [] } = route.params ?? {};


    const [desgloseGastos, setDesgloseGastos] = useState({});

    const obtenerDesgloseGastos = async () => {
        try {
            const data = await getDesgloseGastos(campo.campo, anioCierre);
            setDesgloseGastos(data[String(campo.campo)] ?? null)
        } catch (error) {
            console.log('Error en la llamada desglose de gastos:', error)
        }
    }

    useEffect(() => {
        obtenerDesgloseGastos();
    }, [campo.campo, anioCierre]);

    const ingresos = Number(campo.ingresos || 0) * 1000;
    const gastos = Number(campo.gastos || 0) * 1000;
    const superficie = Number(campo.superficie || 0);
    const kgIngreso = Number(campo.kgIngreso || 0);
    const beneficio = ingresos - gastos;
    const rendimiento = superficie > 0 ? (beneficio / superficie) : 0;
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
            {!!campo.nomCampo && (
                <Text accessibilityRole="header" style={styles.nombreCampo}>{campo.nomCampo}</Text>
            )}
            <ResumenEconomico indicadores={[
                { titulo: "BENEFICIOS", valor: formatearNumero(beneficio) + '€' },
                { titulo: "RENDIMIENTO (€/hng)", valor: superficie > 0 ? formatearNumero(rendimiento) + '€' : '—' },
                { titulo: "BENEFICIOS/KG", valor: kgIngreso > 0 ? formatearNumero(beneficioKg) + '€' : '—' },
                { titulo: "MARGEN", valor: ingresos > 0 ? formatearNumero(margen) + '%' : '—' },
            ]} />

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
    nombreCampo: { ...reportes.tituloDetalle, marginBottom: 12 },
    container: base.pantalla,
    sectionTitle: reportes.sectionTitle,
    grafica: reportes.graficaResumen,
    cardGrafica: reportes.tarjetaResumen,
    tag: reportes.etiquetaAmarilla,
    tag: reportes.etiquetaClara,

    tagText: reportes.tagText,
    tagV: reportes.etiquetaVerde,
})