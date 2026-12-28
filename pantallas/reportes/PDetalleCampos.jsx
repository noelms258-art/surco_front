import { base } from '../../src/styles/base';
import { listas } from '../../src/styles/listas';
import { paleta } from '../../src/styles/paleta';
import { reportes } from '../../src/styles/reportes';
import { View, Text, StyleSheet, Pressable, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import PGraficaBeneficiosCampos from './Graficas/PGraficaBeneficiosCampos';
import PGraficaMargenCampo from './Graficas/PGraficaMargenCampo';
import PGraficaRendimientoCampos from './Graficas/PGraficaRendimientoCampos';


export default function PDetalleCampos({ route, navigation }) {

    const { anioCierre, campos = [] } = route.params ?? {};

    const [tipoGrafica, setTipoGrafica] = useState("beneficio");

    return (
        <ScrollView style={styles.container}
            contentContainerStyle={styles.contenido}
            showsVerticalScrollIndicator={false}>
            <View style={styles.tabs}>
                <TouchableOpacity
                    activeOpacity={0.9}
                    style={[styles.tab, tipoGrafica === "beneficio" && styles.tabActivo]}
                    onPress={() => setTipoGrafica("beneficio")}>
                    <Text style={[styles.textoTab, tipoGrafica === "beneficio" && styles.textoTabActivo]}>
                        Beneficio
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    activeOpacity={0.9}
                    style={[styles.tab, tipoGrafica === "rendimiento" && styles.tabActivo]}
                    onPress={() => setTipoGrafica("rendimiento")}>
                    <Text style={[styles.textoTab, tipoGrafica === "rendimiento" && styles.textoTabActivo]} >
                        Rendimiento
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    activeOpacity={0.9}
                    style={[styles.tab, tipoGrafica === "margen" && styles.tabActivo]}
                    onPress={() => setTipoGrafica("margen")}>
                    <Text style={[styles.textoTab, tipoGrafica === "margen" && styles.textoTabActivo]}>
                        Margen
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.cardGrafica}>
                {tipoGrafica === "beneficio" && (
                    <View>
                        <Text style={styles.tituloGrafica}>Beneficio por campo en €</Text>
                        <PGraficaBeneficiosCampos graficaCampos={campos} />
                    </View>
                )}
                {tipoGrafica === "rendimiento" && (
                    <View>
                        <Text style={styles.tituloGrafica}>Rendimiento por campo</Text>
                        <PGraficaRendimientoCampos graficaCampos={campos} />
                    </View>
                )}
                {tipoGrafica === "margen" && (
                    <View>
                        <Text style={styles.tituloGrafica}> Margen por campo</Text>
                        <PGraficaMargenCampo graficaCampos={campos} />
                    </View>
                )}
            </View>

            <View style={styles.cabeceraDetalle}>
                <Text style={styles.tituloDetalle}>Detalle campos</Text>
                <Text style={styles.textoEntrar}>Toca para ver el campo </Text>
            </View>

            {campos.map((campo) => {
                const ingresos = Number(campo.ingresos ?? 0);
                const gastos = Number(campo.gastos ?? 0);
                const beneficio =
                    ingresos - gastos;
                const margen =
                    ingresos > 0
                        ? (beneficio / ingresos) * 100
                        : 0;
                return (
                    <TouchableOpacity onPress={() => navigation.navigate("Detalle campo", { anioCierre, campo })}
                        key={campo.codCampo ?? campo.campo}>
                        <View style={styles.cardCampo} >
                            <View style={styles.iconoCampo}>
                            </View>
                            <View style={styles.infoCampo}>
                                <Text style={styles.nombreCampo}>{campo.nomCampo}</Text>
                                <Text style={styles.cultivoCampo}>{campo.campo === 'sin_campo' ? 'Movimientos sin asignar' : 'Cultivo del campo'}</Text>
                            </View>
                            <View style={styles.datosCampo}>
                                <Text style={styles.beneficioCampo}>
                                    {(beneficio * 1000).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
                                </Text>
                                <Text style={styles.margenCampo}>
                                    {ingresos > 0 ? Math.round(margen) + '% margen' : 'Sin ingresos'}
                                </Text>
                            </View>
                            <View style={styles.arrow}>
                                <MaterialIcons
                                    name="chevron-right"
                                    size={20}
                                    color={paleta.gris}
                                />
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
    cardCampo: reportes.tarjetaDetalle,
    iconoCampo: reportes.iconoDetalle,
    infoCampo: base.flexible,
    nombreCampo: reportes.textoResultado,
    cultivoCampo: reportes.descripcionDetalle,
    datosCampo: reportes.datosDetalle,
    beneficioCampo: reportes.textoResultado,
    margenCampo: reportes.margenDetalle,
    botonEntrar: {
        width: 35,
        height: 35,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: "#DDD8CE",
        justifyContent: "center",
        alignItems: "center",
    },
    arrow: listas.flecha,
})