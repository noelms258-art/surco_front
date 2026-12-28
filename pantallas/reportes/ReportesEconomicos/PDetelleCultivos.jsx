import { base } from '../../../src/styles/base';
import { listas } from '../../../src/styles/listas';
import { paleta } from '../../../src/styles/paleta';
import { reportes } from '../../../src/styles/reportes';

import { View, Text, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import PGraficaMargenCultivos from '../Graficas/PGraficaMargenCultivos';
import PGraficaRendimientoCultivos from '../Graficas/PGraficaRendimientoCultivos';
import PGraficaBeneficiosCultivos from '../Graficas/PGraficaBeneficiosCultivos';
import { useState } from 'react';


export default function PDetalleCultivos({ route, navigation }) {

    const { anioCierre, cultivos = [] } = route.params ?? {};

    const [tipoGrafica, setTipoGrafica] = useState("beneficio");

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contenido}
            showsVerticalScrollIndicator={false}>
            <View style={styles.tabs}>
                <TouchableOpacity
                    activeOpacity={0.9}
                    style={[
                        styles.tab,
                        tipoGrafica === "beneficio" && styles.tabActivo
                    ]}
                    onPress={() => setTipoGrafica("beneficio")}>
                    <Text style={[
                        styles.textoTab,
                        tipoGrafica === "beneficio" && styles.textoTabActivo
                    ]}>
                        Beneficio
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    activeOpacity={0.9}
                    style={[
                        styles.tab,
                        tipoGrafica === "rendimiento" && styles.tabActivo
                    ]}
                    onPress={() => setTipoGrafica("rendimiento")}>
                    <Text style={[
                        styles.textoTab,
                        tipoGrafica === "rendimiento" && styles.textoTabActivo
                    ]}>
                        Rendimiento
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    activeOpacity={0.9}
                    style={[
                        styles.tab,
                        tipoGrafica === "margen" && styles.tabActivo
                    ]}
                    onPress={() => setTipoGrafica("margen")}>
                    <Text style={[
                        styles.textoTab,
                        tipoGrafica === "margen" && styles.textoTabActivo
                    ]}>
                        Margen
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.cardGrafica}>

                {tipoGrafica === "beneficio" && (
                    <View>
                        <Text style={styles.tituloGrafica}>
                            Beneficio por cultivo en €
                        </Text>
                        <PGraficaBeneficiosCultivos graficaCultivos={cultivos} />
                    </View>
                )}

                {tipoGrafica === "rendimiento" && (
                    <View>
                        <Text style={styles.tituloGrafica}>
                            Rendimiento por cultivo (€/hng)
                        </Text>
                        <PGraficaRendimientoCultivos graficaCultivos={cultivos} />
                    </View>
                )}

                {tipoGrafica === "margen" && (
                    <View>
                        <Text style={styles.tituloGrafica}>
                            Margen por cultivo
                        </Text>
                        <PGraficaMargenCultivos graficaCultivos={cultivos} />
                    </View>
                )}

            </View>
            <View style={styles.cabeceraDetalle}>
                <Text style={styles.tituloDetalle}>
                    Detalle cultivos
                </Text>

                <Text style={styles.textoEntrar}>
                    Toca para ver el cultivo
                </Text>
            </View>

            {cultivos.map((cultivo, index) => {

                const ingresos = Number(cultivo.ingresos ?? 0);
                const gastos = Number(cultivo.gastos ?? 0);

                const beneficio = ingresos - gastos;

                const margen = ingresos > 0
                    ? (beneficio / ingresos) * 100
                    : 0;

                return (
                    <TouchableOpacity
                        key={cultivo.codFruta ?? index}
                        activeOpacity={0.9}
                        onPress={() =>
                            navigation.navigate(
                                "Detalle cultivo",
                                { anioCierre, cultivo }
                            )
                        }>
                        <View style={styles.cardCultivo}>
                            <View style={styles.iconoCultivo}>
                                <MaterialCommunityIcons
                                    name="sprout"
                                    size={25}
                                    color={paleta.verde}/>
                            </View>

                            <View style={styles.infoCultivo}>
                                <Text style={styles.nombreCultivo}>
                                    {cultivo.nomFruta ??
                                        `Cultivo ${cultivo.codFruta}`}
                                </Text>

                                <Text style={styles.descripcionCultivo}>
                                    {Number(cultivo.kgIngreso ?? 0)
                                        .toLocaleString('es-ES')} kg recolectados
                                </Text>
                            </View>

                            <View style={styles.datosCultivo}>
                                <Text style={styles.beneficioCultivo}>
                                    {(beneficio * 1000).toLocaleString(
                                        'es-ES',
                                        {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        }
                                    )} €
                                </Text>
                                <Text style={styles.margenCultivo}>
                                    {ingresos > 0 ? Math.round(margen) + '% margen' : 'Sin ingresos'}
                                </Text>
                            </View>

                            <View style={styles.arrow}>
                                <MaterialIcons
                                    name="chevron-right"
                                    size={20}
                                    color={paleta.gris}/>
                            </View>

                        </View>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantalla,
    contenido: reportes.contenido,
    tabs: reportes.tabs,
    tab: reportes.tab,
    tabActivo: reportes.tabActivo,
    textoTab: reportes.textoTab,
    textoTabActivo: base.textoTabActivo,
    cardGrafica: reportes.cardGrafica,
    tituloGrafica: reportes.tituloGrafica,
    cabeceraDetalle: reportes.cabeceraDetalle,
    tituloDetalle: reportes.tituloDetalle,
    textoEntrar: reportes.textoEntrar,
    cardCultivo: reportes.tarjetaDetalle,
    iconoCultivo: reportes.iconoDetalle,
    infoCultivo: base.flexible,
    nombreCultivo: reportes.textoResultado,
    descripcionCultivo: reportes.descripcionDetalle,
    datosCultivo: reportes.datosDetalle,
    beneficioCultivo: reportes.textoResultado,
    margenCultivo: reportes.margenDetalle,
    arrow: listas.flecha,
});
