import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import Toast from 'react-native-toast-message';

export default function PModificarExplotacion({ navigation, route }) {

    const [campo, setCampo] = useState(() => route.params?.campo ?? null);

    const [errores, setErrores] = useState({});

    const limpiarError = (campo) => {
        setErrores(prev => ({
            ...prev,
            [campo]: false
        }));
    };

    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    return (
        <ScrollView style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nombre campo</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce el nombre'
                        style={[styles.textInput, errores.nomCampo && styles.inputError]}
                        value={campo?.nomCampo ?? ''}
                        onChangeText={(text) => {
                            setCampo(prev => ({
                                ...prev,
                                nomCampo: text
                            }))
                            limpiarError('nomCampo')
                        }} />
                </View>


                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Cultivos</Text>
                    </View>

                    <View style={styles.cultivosContainer}>
                        {campo.frutas?.length > 0 ? (
                            campo.frutas.map((fruta) => (
                                <TouchableOpacity
                                    key={fruta.codFruta}
                                    style={styles.cultivo}
                                    onPress={() =>
                                        navigation.navigate('Añadir Cultivo', {
                                            fruta: fruta,
                                            codCampo: campo.codCampo
                                        })
                                    }>
                                    <Text style={styles.textoCultivo}>{fruta.variedad}</Text>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <Text style={styles.valor}>Sin cultivos</Text>
                        )}
                    </View>
                </View>
 
                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Alquilado</Text>
                        </View>

                        <TouchableOpacity style={[styles.fila, { marginBottom: 3 }]}
                            onPress={() => setCampo(prev => ({
                                ...prev,
                                alquilado: prev.alquilado === true ? null : true
                            }))}>
                            <Text style={{ marginRight: 10 }}>Si</Text>
                            <View style={styles.checkbox}>
                                {campo?.alquilado === true && (
                                    <Text>✓</Text>
                                )}
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity style={styles.fila}
                            onPress={() => setAlquilado(prev => ({
                                ...prev,
                                alquilado: prev.alquilado === false ? null : false
                            }))}>
                            <Text style={{ marginRight: 10 }}>No</Text>
                            <View style={styles.checkbox}>
                                {campo?.alquilado === false && (
                                    <Text>✓</Text>
                                )}
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Coste alquiler</Text>
                        </View>

                        <TextInput
                            placeholder='Introduce el cantidad'
                            style={[styles.textInput, errores.costeAlq && styles.inputError]}
                            value={campo?.costeAlq ?? ''}
                            keyboardType="number-pad"
                            onChangeText={(text) => {
                                setTxtImpAlq(prev => ({
                                    ...prev,
                                    costeAlq: text
                                }));
                                limpiarError('costeAlq')
                            }} />
                    </View>
                </View>

                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Mes de cierre</Text>
                        </View>
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Ultimo cierre</Text>
                        </View>
                    </View>
                </View>

            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F4EB'
    },
    content: {
        paddingTop: 17,
        paddingBottom: 30,
    },

    button: {
        width: '92%',
        minHeight: 80,
        alignSelf: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 13,
        paddingVertical: 10,
        marginBottom: 11,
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
    textContainer: {
        flex: 1,
    },
    textButton: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1F2A24',
    },
    arrow: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#DFDBCF',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8,
    },
    description: {
        fontSize: 12,
        fontStyle: 'italic',
        color: '#918B7F',
        lineHeight: 16,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 13,
    },
    iconDatos: {
        backgroundColor: '#F2EFEF',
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
    fila: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    texto: {
        fontSize: 16,
        marginBottom: 5,
        color: '#333',
        fontWeight: '500'
    },
    textInput: {
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
        alignItems: 'center'
    },
    dobleFila: {
        flexDirection: 'row',
        gap: 11,
    },
    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputError: {
        borderColor: '#DC3545',
        borderWidth: 2,
        backgroundColor: '#FFF5F5',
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
})