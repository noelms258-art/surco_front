import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { listas } from '../../../src/styles/listas';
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
            <LeyendaObligatorios />
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nombre campo<Obligatorio /></Text>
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
                        <Text style={styles.texto}>Cultivos<Obligatorio /></Text>
                    </View>

                    <View style={styles.cultivosContainer}>
                        {campo?.frutas?.length > 0 ? (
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
                            <Text style={formularios.margenDerecho}>Si</Text>
                            <View style={styles.checkbox}>
                                {campo?.alquilado === true && (
                                    <Text>✓</Text>
                                )}
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity style={styles.fila}
                            onPress={() => setCampo(prev => ({
                                ...prev,
                                alquilado: prev.alquilado === false ? null : false
                            }))}>
                            <Text style={formularios.margenDerecho}>No</Text>
                            <View style={styles.checkbox}>
                                {campo?.alquilado === false && (
                                    <Text>✓</Text>
                                )}
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Coste alquiler{campo?.alquilado && <Obligatorio />}</Text>
                        </View>

                        <TextInput
                            placeholder='Introduce el cantidad'
                            style={[styles.textInput, errores.costeAlq && styles.inputError]}
                            value={String(campo?.costeAlq ?? '')}
                            keyboardType="decimal-pad"
                            onChangeText={(text) => {
                                setCampo(prev => ({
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
    container: base.pantalla,
    content: base.contenido,

    button: listas.botonMenu,
    textContainer: base.flexible,
    textButton: listas.textoMenu,
    arrow: listas.flecha,
    description: listas.descripcion,
    iconContainer: listas.iconoMenu,
    iconDatos: listas.iconoDatos,
    card: formularios.tarjetaFormulario,
    objeto: formularios.campo,
    fila: base.filaCentrada,
    texto: formularios.etiqueta,
    textInput: formularios.entrada,
    dobleFila: formularios.dobleFila,
    checkbox: formularios.checkbox,
    inputError: formularios.error,
    cultivosContainer: base.cultivosContainer,
    cultivo: base.cultivo,
    textoCultivo: base.textoCultivo,
})