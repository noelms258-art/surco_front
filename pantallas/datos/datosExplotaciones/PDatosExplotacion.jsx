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
            console.log('Error en la llamada campos:', error);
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
    container: {
        flex: 1,
        backgroundColor: '#F7F4EB',
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 17,
        paddingBottom: 30,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingTop: 17,
        paddingBottom: 16,
        borderWidth: 1,
        borderColor: '#F0ECE2',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    objeto: {
        flex: 1,
        marginBottom: 15,
    },
    texto: {
        fontSize: 16,
        marginBottom: 5,
        color: '#333',
        fontWeight: '500',
    },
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
        color: '#1F2A24',
        fontWeight: '500',
    },
    dobleFila: {
        flexDirection: 'row',
        gap: 11,
    },
    cultivosContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 4,
    },
    cultivo: {
        backgroundColor: '#E8F3E8',
        borderRadius: 10,
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderWidth: 1,
        borderColor: '#CFE5CF',
    },
    textoCultivo: {
        fontSize: 14,
        color: '#376A43',
        fontWeight: '600',
    },
    buttonGuardar: {
        width: '100%',
        height: 49,

        backgroundColor: '#E1EEDC',

        borderRadius: 11,

        alignItems: 'center',
        justifyContent: 'center',

        marginTop: 11,
    },
    buttonCancelar: {
        height: 55,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5,
    },
    textGuardar: {
        color: '#37653A',
        fontWeight: '700',
        fontSize: 15,
    },
    textCancelar: {
        fontSize: 15,
        fontWeight: '600',
        color: '#918B7F',
    },
});
