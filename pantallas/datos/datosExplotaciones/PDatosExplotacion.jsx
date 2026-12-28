import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { paleta } from '../../../src/styles/paleta';
import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { getCampo } from '../../../src/services/usuariosServices';
import Toast from 'react-native-toast-message';

const MESES = [
    'Enero', 'Febrero', 'Marzo', 'Abril',
    'Mayo', 'Junio', 'Julio', 'Agosto',
    'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export default function PDatosExplotacion({ navigation, route }) {

    const [campo, setCampo] = useState(null);

    const obtenerCampo = async () => {
        try {
            const data = await getCampo(route.params?.codCampo);
            setCampo(data);
        } catch (error) {
            setCampo(null);
            Toast.show({ type: 'error', text1: 'No se pudo cargar la explotación' });
        }
    };

    useEffect(() => {
        obtenerCampo();
    }, [route.params?.codCampo]);

    const mostrarMes = (mes) => {
        const numero = Number(mes);
        return numero >= 1 && numero <= 12
            ? MESES[numero - 1]
            : 'Sin especificar';
    };

    const mostrarImporte = (importe) => {
        if (importe === null || importe === undefined || importe === '') {
            return 'Sin especificar';
        }

        return `${Number(importe).toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })} €`;
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {campo && (
                <View style={styles.card}>

                    <View style={styles.objeto}>
                        <Text style={styles.texto}>Nombre campo</Text>
                        <View style={styles.valorContainer}>
                            <Text style={styles.valor}>
                                {campo.nomCampo || 'Sin especificar'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.objeto}>
                        <Text style={styles.texto}>Cultivos</Text>

                        <View style={styles.cultivosContainer}>
                            {campo.frutas?.length > 0 ? (
                                campo.frutas.map((fruta) => (
                                    <View
                                        key={fruta.codFruta}
                                        style={styles.cultivo}>
                                        <Text style={styles.textoCultivo}>
                                            {fruta.variedad}
                                        </Text>
                                    </View>
                                ))
                            ) : (
                                <Text style={styles.valor}>Sin cultivos</Text>
                            )}
                        </View>
                    </View>

                    <View style={styles.dobleFila}>
                        <View style={styles.objeto}>
                            <Text style={styles.texto}>Alquilado</Text>

                            <View style={styles.valorContainer}>
                                <Text style={styles.valor}>
                                    {campo.alquilado === true
                                        ? 'Sí'
                                        : campo.alquilado === false
                                            ? 'No'
                                            : 'Sin especificar'}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.objeto}>
                            <Text style={styles.texto}>Coste alquiler</Text>

                            <View style={styles.valorContainer}>
                                <Text style={styles.valor}>
                                    {campo.alquilado === true
                                        ? mostrarImporte(campo.costeAlq)
                                        : 'No aplica'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.dobleFila}>
                        <View style={styles.objeto}>
                            <Text style={styles.texto}>Mes de cierre</Text>

                            <View style={styles.valorContainer}>
                                <Text style={styles.valor}>
                                    {mostrarMes(campo.mesCierre)}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.objeto}>
                            <Text style={styles.texto}>Último cierre</Text>

                            <View style={styles.valorContainer}>
                                <Text style={styles.valor}>
                                    {campo.ultimoCierre === true
                                        ? 'Sí'
                                        : campo.ultimoCierre === false
                                            ? 'No'
                                            : 'Sin especificar'}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            )}

            <TouchableOpacity
                disabled={!campo}
                onPress={() => navigation.navigate('Modificar explotacion', {
                    campo: campo
                })}
                style={styles.buttonGuardar}>
                <Text style={styles.textGuardar}>Modificar explotación</Text>
            </TouchableOpacity>

            <Toast />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantalla,
    content: {
        paddingHorizontal: 16,
        paddingTop: 17,
        paddingBottom: 30,
    },
    card: formularios.tarjetaFormulario,
    objeto: formularios.campo,
    texto: formularios.etiqueta,
    valorContainer: {
        backgroundColor: '#F9F8F5',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#EAE6DC',
        minHeight: 46,
        justifyContent: 'center',
    },
    valor: {
        fontSize: 15,
        color: paleta.texto,
        fontWeight: '500',
    },
    dobleFila: formularios.dobleFila,
    cultivosContainer: base.cultivosContainer,
    cultivo: base.cultivo,
    textoCultivo: base.textoCultivo,
    buttonGuardar: formularios.guardar,
    buttonCancelar: formularios.cancelar,
    textGuardar: formularios.textoGuardar,
    textCancelar: formularios.textoCancelar,
});
