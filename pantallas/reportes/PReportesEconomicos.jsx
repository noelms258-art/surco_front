import { base } from '../../src/styles/base';
import { reportes } from '../../src/styles/reportes';
import { View, Text, StyleSheet, Pressable, Modal, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useLayoutEffect, useState } from 'react';
import { getIngresosTotales, getGastosTotales } from '../../src/services/reportesEconomicosServices';
import PGraficaCampos from './Graficas/PGraficaCampos';
import PGraficaCultivos from './Graficas/PGraficaCultivos';


export default function PReportesEconomicos({ navigation }) {

    const actual = new Date().getFullYear();
    const [anioInicio, setAnioInicio] = useState(actual);
    const [visible, setVisible] = useState(false);

    useLayoutEffect(() => {
        navigation.setOptions({
            title: 'Reportes económicos',
            headerTitleStyle: { fontSize: 16 },
            headerRight: () => (
                <Pressable style={styles.selector} onPress={() => setVisible(true)}
                    accessibilityRole="button" accessibilityLabel={`Cambiar campaña, año de inicio ${anioInicio}`}>
                    <Text style={styles.anio}>{anioInicio}</Text>
                    <MaterialIcons name="arrow-drop-down" color="white" size={22} />
                </Pressable>
            ),
        });
    }, [navigation, anioInicio]);

    return (
        <>
            <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
                <View style={styles.fondo}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={() => setVisible(false)} />
                    <View style={styles.lista}>
                        <Text style={styles.titulo}>Año de inicio de campaña</Text>
                        <FlatList
                            data={Array.from({ length: 6 }, (_, i) => actual - i)}
                            keyExtractor={String}
                            renderItem={({ item }) => (
                                <Pressable style={styles.opcion} onPress={() => {
                                    setAnioInicio(item);
                                    setVisible(false);
                                }}>
                                    <Text>{item}</Text>
                                    {item === anioInicio && <MaterialIcons name="check" size={22} color="green" />}
                                </Pressable>
                            )}
                        />
                    </View>
                </View>
            </Modal>
            <ResumenCampana key={anioInicio} anioInicio={anioInicio} />
        </>
    );
}

function ResumenCampana({ anioInicio }) {
    const [totales, setTotales] = useState(null);

    useEffect(() => {
        let activo = true;
        Promise.all([getIngresosTotales(anioInicio), getGastosTotales(anioInicio)])
            .then(([ingresos, gastos]) => {
                if (activo) setTotales({
                    ingresoTotal: Number(ingresos[0]?.ingresoTotal ?? 0),
                    gastoTotal: Number(gastos[0]?.gastosTotales ?? 0),
                });
            })
            .catch(() => {
                if (activo) setTotales({ error: true });
            });
        return () => { activo = false; };
    }, [anioInicio]);

    const { ingresoTotal, gastoTotal } = totales ?? {};
    return (
        <ScrollView style={styles.container}>
            {!totales ? <ActivityIndicator /> : totales.error ? (
                <Text>No se han podido cargar los totales de la campaña.</Text>
            ) : (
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
                        <Text style={styles.cardValue}>{ingresoTotal ? Math.trunc(((ingresoTotal - gastoTotal) / ingresoTotal) * 100) + '%' : '—'}</Text>
                        <View style={styles.tagV}>
                            <Text style={styles.tagText}>sobre ingresos</Text>
                        </View>
                    </View>
                </View>
            )}

            <Text style={styles.sectionTitle}>RENDIMIENTO POR CAMPO</Text>
            <View style={reportes.cabeceraCentrada}>
                    <View style={styles.cardGrafica}>
                        <PGraficaCampos anioInicio={anioInicio} style={styles.graficaCampo} />
                    </View>
            </View>

            <Text style={styles.sectionTitle}>RENDIMIENTO POR CULTIVO</Text>
            <View style={reportes.cabeceraCentrada}>
                    <View style={styles.cardGrafica}>
                        <PGraficaCultivos anioInicio={anioInicio} style={styles.graficaCultivo} />
                    </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    selector: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
    anio: { color: 'white', fontWeight: '700', fontSize: 16 },
    fondo: { flex: 1, backgroundColor: '#0006', justifyContent: 'center', alignItems: 'center' },
    lista: { width: '80%', maxHeight: '55%', backgroundColor: 'white', borderRadius: 16, padding: 18 },
    titulo: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
    opcion: { height: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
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