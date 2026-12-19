import { base } from '../../../src/styles/base';
import { listas } from '../../../src/styles/listas';
import { paleta } from '../../../src/styles/paleta';
import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { getCamposByUser } from '../../../src/services/usuariosServices';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function PListaExplotaciones({ navigation }) {

    const [campos, setCampos] = useState([]);

    const obtenerCampos = async () => {
        try {
            const data = await getCamposByUser();
            setCampos(Array.isArray(data) ? data : [])
        } catch (error) {
            console.log('Error en la llamada campos:', error)
        }
    }

    useEffect(() => {
        obtenerCampos();
    }, []);

    return (
        <ScrollView style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>{
                campos.map((campo, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.button}
                        onPress={() => navigation.navigate("Datos explotacion", {
                            nomCampo: campo.nomCampo, codCampo: campo.codCampo, tienePlan: campo.tienePlan, mesCierre: campo.mesCierre
                        })}>
                        <View style={[styles.iconContainer, styles.iconDatos]}>
                            <MaterialCommunityIcons
                                name="map-outline"
                                size={25}
                                color={paleta.lavanda}/>
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.textButton}>{campo.nomCampo}</Text>

                            <Text style={styles.description} numberOfLines={2} >
                                {campo.nomFruta} - {campo.tamaño} - {campo.numArboles} arboles
                            </Text>
                        </View>

                        <View style={styles.arrow}>
                            <MaterialIcons
                                name="chevron-right"
                                size={20}
                                color={paleta.gris}
                            />
                        </View>
                    </TouchableOpacity>
                ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantalla,
    content: base.contenido,

    button: listas.botonMenu,
    textContainer: base.flexible,
    textButton: listas.textoMenu,
    arrow: listas.flecha,
    description: listas.descripcion,
    iconContainer: listas.iconoMenu,
    iconDatos: listas.iconoDatos,
})