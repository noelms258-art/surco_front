import { base } from '../../../src/styles/base';
import { listas } from '../../../src/styles/listas';
import { paleta } from '../../../src/styles/paleta';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';

export default function PPlanAbonado({ navigation, route }) {

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>

            <TouchableOpacity
                onPress={() => navigation.navigate('Visualizar plan abonado', {
                    codCampo: route.params?.codCampo, nomCampo: route.params?.nomCampo, mesCierre: route.params?.mesCierre
                })}
                style={styles.card}>
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name="file-eye-outline" size={26} color={paleta.ocre}/>
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.textCard}>Visualizar plan abonado</Text>
                    <Text style={styles.description} numberOfLines={2}>
                        Cuaderno de campo y reportes económicos y productivos
                    </Text>
                </View>
                <View style={styles.arrow}>
                    <Ionicons name="chevron-forward" size={17} color={paleta.gris} />
                </View>
            </TouchableOpacity>
            {route.params?.tienePlan === 1 && (
                <TouchableOpacity
                    onPress={() => navigation.navigate('Editar plan abonado', {
                        codCampo: route.params?.codCampo, nomCampo: route.params?.nomCampo, mesCierre: route.params?.mesCierre
                    })}
                    style={styles.card}>
                    <View style={styles.iconContainer}>
                        <FontAwesome5 name='pen' size={20} color={paleta.ocre} style={styles.icono} />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.textCard}>Editar plan abonado</Text>
                        <Text style={styles.description} numberOfLines={2}>
                            Introducción de los objetivos de abonado mensual en productos o nutrientes
                        </Text>
                    </View>
                    <View style={styles.arrow}>
                        <Ionicons name="chevron-forward" size={17} color={paleta.gris} />
                    </View>
                </TouchableOpacity>
            )}
            {route.params?.tienePlan === 0 && (
                <TouchableOpacity
                    onPress={() => navigation.navigate('Crear plan abonado', {
                        codCampo: route.params?.codCampo, nomCampo: route.params?.nomCampo, mesCierre: route.params?.mesCierre
                    })}
                    style={styles.card}>
                    <View style={styles.iconContainer}>
                        <FontAwesome5 name='pen' size={20} color={paleta.ocre} style={styles.icono} />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.textCard}>Crear plan abonado</Text>
                        <Text style={styles.description} numberOfLines={2}>
                            Introducción de los objetivos de abonado mensual en productos o nutrientes
                        </Text>
                    </View>
                    <View style={styles.arrow}>
                        <Ionicons name="chevron-forward" size={17} color={paleta.gris} />
                    </View>
                </TouchableOpacity>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantalla,
    content: base.contenido,
    izquierda: base.flexible,
    derecha: listas.derecha,
    boton: {
        width: '92%',
        alignSelf: 'center',
        flexDirection: 'row',
        backgroundColor: paleta.superficie,
        borderRadius: 16,
        padding: 14,
        alignItems: 'center',
        marginBottom: 11,
        borderWidth: 1,
        borderColor: paleta.borde,
        elevation: 2,
        shadowColor: paleta.negro,
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    separador: listas.separador,
    fila: listas.fila,
    texto: base.textoSecundario,
    valor: listas.valor,
    textCumplimiento: base.textoDestacado,
    card: listas.tarjetaCampo,
    textCard: listas.textoTarjetaCampo,
    iconContainer: listas.iconoCampo,
    arrow: listas.flechaCampo,
    description: listas.descripcion,
    textContainer: base.flexible,
})