import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { listas } from '../../../src/styles/listas';
import { paleta } from '../../../src/styles/paleta';
import {
    StyleSheet,
    View,
    TouchableOpacity,
    Text,
    ScrollView
} from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useRegistro } from '../../../src/utils/RegistroContext';



export default function PRegistroExplotaciones({ navigation, route }) {

    const { datosRegistro, actualizarRegistro } = useRegistro();

    const [explotaciones, setExplotaciones] = useState([]);

    const addExplotacion = (explo) => {
        setExplotaciones((prev) => [...prev, explo]);

        Toast.show({
            type: 'success',
            text1: 'Expotacion guardada correctamente',
            visibilityTime: 2000,
        });
    };

    const updateExplotacion = (index, explotacionActu) => {
        setExplotaciones((prev) =>
            prev.map((p, i) => (
                i === index ? explotacionActu : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Expotacion guardada correctamente',
            visibilityTime: 2000,
        });
    };

    const guardar = async () => {
        if (explotaciones.length === 0) {
            mostrarError('Debes introducir al menos una explotación');
            return;
        }

        if (!explotaciones.some((explo) => explo.ultimoCierre === true)) {
            mostrarError('Alguna explotacion debe indicar el mes de cierre final');
            return;
        }

        actualizarRegistro({
            explotaciones: explotaciones
        });

        navigation.navigate('Registro activos')
    };

    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    useEffect(() => {

        if (
            explotaciones.length === 0 &&
            !route.params?.explotacion
        ) {
            navigation.navigate('Añadir explotacion', {
                onAdd: addExplotacion,
                primeraEntrada: true
            });
        }

    }, [
        explotaciones.length,
        route.params?.explotacion,
        navigation
    ]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {explotaciones.map((explotacion, index) => (
                <TouchableOpacity
                    key={`${explotacion.nomCampo}-${index}`}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir explotacion',
                            {
                                explotacion: explotacion,
                                index,
                                onUpdate: updateExplotacion,
                                primeraEntrada: false
                            })}>
                    <Text style={styles.textCard}>{explotacion.nomCampo}</Text>
                </TouchableOpacity>
            ))}

            <View style={styles.addIcono}>
                <TouchableOpacity
                    style={styles.icon}
                    activeOpacity={0.7}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir explotacion',
                            {
                                onAdd: addExplotacion,
                                primeraEntrada: false
                            })}>
                    <Ionicons
                        name="add"
                        size={25}
                        color={paleta.iconoNuevo} />
                </TouchableOpacity>


                <Text style={styles.textNvProd}>Introducir nueva explotacion</Text>

            </View>

            <TouchableOpacity
                onPress={guardar}
                style={styles.buttonGuardar}
                activeOpacity={0.8}>
                <Text style={styles.textGuardar}> Siguiente </Text>
            </TouchableOpacity>

            <Toast />

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: base.pantallaConMargen,
    content: base.contenido,
    card: base.tarjeta,
    textCard: listas.textoTarjeta,
    addIcono: listas.agregar,
    icon: listas.icono,
    textNvProd: listas.textoNuevo,
    buttonGuardar: formularios.guardar,
    textGuardar: formularios.textoGuardar,

});