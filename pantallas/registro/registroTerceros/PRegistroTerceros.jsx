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



export default function PRegistroTerceros({ navigation, route }) {

    const { datosRegistro, actualizarRegistro } = useRegistro();

    const [terceros, setTerceros] = useState([]);

    const addTerceros = (tercero) => {
        setTerceros((prev) => [...prev, tercero]);

        Toast.show({
            type: 'success',
            text1: 'Tercero guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const updateTerceros = (index, terceroActu) => {
        setExplotaciones((prev) =>
            prev.map((p, i) => (
                i === index ? terceroActu : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Tercero guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const guardar = async () => {
        actualizarRegistro({
            terceros: terceros
        });

        navigation.navigate('Protege tu cuenta')
    };
    
    useEffect(() => {

        if (
            terceros.length === 0 &&
            !route.params?.tercero
        ) {
            navigation.navigate('Añadir tercero', {
                onAdd: addTerceros,
                primeraEntrada: true
            });
        }

    }, [
        terceros.length,
        route.params?.tercero,
        navigation
    ]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {terceros.map((tercero, index) => (
                <TouchableOpacity
                    key={`${tercero.nomCampo}-${index}`}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir tercero',
                            {
                                tercero: tercero,
                                index,
                                onUpdate: updateTerceros,
                                primeraEntrada: false
                            })}>
                    <Text style={styles.textCard}>{tercero.nomTercero}</Text>
                </TouchableOpacity>
            ))}

            <View style={styles.addIcono}>
                <TouchableOpacity
                    style={styles.icon}
                    activeOpacity={0.7}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir tercero',
                            {
                                onAdd: addTerceros,
                                primeraEntrada: false
                            })}>
                    <Ionicons
                        name="add"
                        size={25}
                        color={paleta.iconoNuevo} />
                </TouchableOpacity>


                <Text style={styles.textNvProd}>Introducir un nuevo tercero</Text>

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