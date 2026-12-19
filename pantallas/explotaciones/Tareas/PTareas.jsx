import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { listas } from '../../../src/styles/listas';
import { paleta } from '../../../src/styles/paleta';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { insertTareas } from '../../../src/services/tareasService';


export default function PTareas({ navigation, route }) {

    const [tareas, setTareas] = useState([]);

    const addTarea = (tarea) => {
        setTareas((prev) => [...prev, tarea]);

        Toast.show({
            type: 'success',
            text1: 'Tarea guardada correctamente',
            visibilityTime: 2000,
        });
    };

    const updateTarea = (index, tareaActu) => {
        setTareas((prev) =>
            prev.map((p, i) => (
                i === index ? tareaActu : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Tarea guardada correctamente',
            visibilityTime: 2000,
        });
    };

    const guardar = async () => {
        try {
            await insertTareas(tareas.map(t => ({ ...t, codCampo: route.params.codCampo })));

            navigation.navigate('Campo', { guardado: true, codCampo: route.params?.codCampo, tienePlan: route.params?.tienePlan });

        } catch (error) {
            mostrarError('No se ha podido insertar las tareas')
            console.log('Error al insertar tareas:', error);
        }
    };

    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    useEffect(() => {

        if (tareas.length === 0 && !route.params?.tarea) {
            navigation.navigate('Añadir tarea', {
                onAdd: addTarea,
                primeraEntrada: true
            });
        }

    }, [tareas.length, route.params?.tarea, navigation]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {tareas.map((tarea, index) => (
                <TouchableOpacity
                    key={`${tarea}-${index}`}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir tarea',
                            {
                                tarea: tarea,
                                index,
                                onUpdate: updateTarea,
                                primeraEntrada: false
                            })}>
                    <Text style={styles.textCard}>{tarea.nomTarea} - {tarea.nomTercero}</Text>
                </TouchableOpacity>
            ))}

            <View style={styles.addIcono}>
                <TouchableOpacity
                    style={styles.icon}
                    activeOpacity={0.7}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir tarea',
                            {
                                onAdd: addTarea,
                                primeraEntrada: false
                            })}>
                    <Ionicons
                        name="add"
                        size={25}
                        color={paleta.iconoNuevo} />
                </TouchableOpacity>


                <Text style={styles.textNvProd}>Introducir nueva tarea</Text>

            </View>

            <TouchableOpacity
                onPress={guardar}
                style={styles.buttonGuardar}
                activeOpacity={0.8}>
                <Text style={styles.textGuardar}> Guardar </Text>
            </TouchableOpacity>

            <Toast />

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantallaConMargen,
    content: base.contenido,
    card: {
        width: '90%',
        backgroundColor: paleta.superficie,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        alignSelf: 'center',
        marginTop: 10,
        marginBottom: 20,
    },
    textCard: listas.textoTarjeta,
    addIcono: listas.agregar,
    icon: listas.icono,
    textNvProd: listas.textoNuevo,
    buttonGuardar: formularios.guardar,
    textGuardar: formularios.textoGuardar,

});