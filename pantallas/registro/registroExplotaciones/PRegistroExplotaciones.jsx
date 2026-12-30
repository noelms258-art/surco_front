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



export default function PRegistroExplotaciones({ navigation, route, datos }) {

    const consulta = datos !== undefined;
    const { actualizarRegistro } = useRegistro();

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

        const cierre = Math.max(...explotaciones.map(e => Number(e.mesCierre)));
        actualizarRegistro({
            explotaciones: explotaciones.map(e => ({
                ...e, ultimoCierre: Number(e.mesCierre) === cierre
            }))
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
        if (consulta) return;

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
        consulta,
        explotaciones.length,
        route.params?.explotacion,
        navigation
    ]);

    return (
        <ScrollView
            style={consulta && datos.length ? base.pantalla : styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {consulta && datos.length === 0 && <Text>No hay explotaciones registradas.</Text>}
            {(consulta ? datos : explotaciones).map((explotacion, index) => (
                <TouchableOpacity
                    key={explotacion.codCampo ?? index}
                    style={consulta ? [listas.botonMenu, listas.contenidoDatos] : styles.card}
                    onPress={() => consulta
                        ? navigation.navigate('Datos explotacion', { codCampo: explotacion.codCampo })
                        : navigation.navigate(
                            'Añadir explotacion',
                            {
                                explotacion: explotacion,
                                index,
                                onUpdate: updateExplotacion,
                                primeraEntrada: false
                            })}>
                    <Text style={consulta ? listas.textoMenu : styles.textCard}>{explotacion.nomCampo}</Text>
                    {!!explotacion.nomSistemaRiego && <Text style={consulta ? listas.detalleDatos : undefined}>Riego · {explotacion.nomSistemaRiego}</Text>}
                    <Text style={consulta ? listas.detalleDatos : undefined}>{explotacion.superficie} ha · {explotacion.cultivos?.map(c => c.nomVar).join(', ')}</Text>
                </TouchableOpacity>
            ))}

            {!consulta && (
                <>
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
                </>
            )}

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