import ResumenEconomico from '../../src/components/ResumenEconomico';
import { base } from '../../src/styles/base';
import { reportes } from '../../src/styles/reportes';
import { View, Text, StyleSheet, Pressable, Modal, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useLayoutEffect, useState } from 'react';
import { getCampanaActual, getIngresosTotales, getGastosTotales } from '../../src/services/reportesEconomicosServices';
import PGraficaCampos from './Graficas/PGraficaCampos';
import PGraficaCultivos from './Graficas/PGraficaCultivos';


const formatearEuros = valor => Number(valor).toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
}) + '€';

export default function PReportesEconomicos({ navigation }) {

    const [campanas, setCampanas] = useState(null);
    const [anioCierre, setAnioCierre] = useState(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let activo = true;
        getCampanaActual().then(({ anioCierre, ultimoAnioDisponible }) => {
            if (activo) {
                const cantidad = 6 + ultimoAnioDisponible - anioCierre;
                setCampanas(Array.from({ length: cantidad }, (_, i) => ultimoAnioDisponible - i));
                setAnioCierre(anioCierre);
            }
        }).catch(() => { if (activo) setCampanas(false); });
        return () => { activo = false; };
    }, []);

    useLayoutEffect(() => {
        navigation.setOptions({
            title: 'Reportes económicos',
            headerTitleStyle: { fontSize: 16 },
            headerRight: () => anioCierre && (
                <Pressable style={styles.selector} onPress={() => setVisible(true)}
                    accessibilityRole="button" accessibilityLabel={`Cambiar campaña, año de cierre ${anioCierre}`}>
                    <Text style={styles.anio}>{anioCierre}</Text>
                    <MaterialIcons name="arrow-drop-down" color="white" size={22} />
                </Pressable>
            ),
        });
    }, [navigation, anioCierre]);

    if (campanas === false) return <Text>No se ha podido consultar el año de cierre de la campaña.</Text>;
    if (!campanas) return <ActivityIndicator />;

    return (
        <>
            <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
                <View style={styles.fondo}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={() => setVisible(false)} />
                    <View style={styles.lista}>
                        <Text style={styles.titulo}>Año de cierre de campaña</Text>
                        <FlatList
                            data={campanas}
                            keyExtractor={String}
                            renderItem={({ item }) => (
                                <Pressable style={styles.opcion} onPress={() => {
                                    setAnioCierre(item);
                                    setVisible(false);
                                }}>
                                    <Text>{item}</Text>
                                    {item === anioCierre && <MaterialIcons name="check" size={22} color="green" />}
                                </Pressable>
                            )}
                        />
                    </View>
                </View>
            </Modal>
            <ResumenCampana key={anioCierre} anioCierre={anioCierre} />
        </>
    );
}

function ResumenCampana({ anioCierre }) {
    const [totales, setTotales] = useState(null);

    useEffect(() => {
        let activo = true;
        Promise.all([getIngresosTotales(anioCierre), getGastosTotales(anioCierre)])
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
    }, [anioCierre]);

    const { ingresoTotal, gastoTotal } = totales ?? {};
    return (
        <ScrollView style={styles.container}>
            {!totales ? <ActivityIndicator /> : totales.error ? (
                <Text>No se han podido cargar los totales de la campaña.</Text>
            ) : (
                <ResumenEconomico indicadores={[
                    { titulo: "INGRESOS TOTALES", valor: formatearEuros(ingresoTotal) },
                    { titulo: "GASTOS TOTALES", valor: formatearEuros(gastoTotal),
                      nota: <View style={styles.tag}><Text style={styles.tagText}>incl. impuestos</Text></View> },
                    { titulo: "BENEFICIOS TOTALES", valor: formatearEuros(ingresoTotal - gastoTotal) },
                    { titulo: "MARGEN", valor: ingresoTotal ? Math.trunc(((ingresoTotal - gastoTotal) / ingresoTotal) * 100) + '%' : '—',
                      nota: <View style={styles.tagV}><Text style={styles.tagText}>sobre ingresos</Text></View> },
                ]} />
            )}

            <Text style={styles.sectionTitle}>RENDIMIENTO POR CAMPO</Text>
            <View style={reportes.cabeceraCentrada}>
                    <View style={styles.cardGrafica}>
                        <PGraficaCampos anioCierre={anioCierre} style={styles.graficaCampo} />
                    </View>
            </View>

            <Text style={styles.sectionTitle}>RENDIMIENTO POR CULTIVO</Text>
            <View style={reportes.cabeceraCentrada}>
                    <View style={styles.cardGrafica}>
                        <PGraficaCultivos anioCierre={anioCierre} style={styles.graficaCultivo} />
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
    sectionTitle: reportes.sectionTitle,
    grafica: reportes.graficaResumen,
    cardGrafica: reportes.tarjetaResumen,
    tag: reportes.etiquetaAmarilla,
    tag: reportes.etiquetaClara,

    tagText: reportes.tagText,
    tagV: reportes.etiquetaVerde,
})