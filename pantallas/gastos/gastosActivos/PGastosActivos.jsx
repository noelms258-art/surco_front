import { useGuardarMovimientos } from '../../../src/utils/useGuardarMovimientos';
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
import { insertActivos } from '../../../src/services/activosService';
import Toast from 'react-native-toast-message';


export default function PGastosActivos({ navigation, route }) {

    const [activos, setActivos] = useState([]);

    const addActivo = (gasto) => {
        setActivos((prev) => [...prev, gasto]);

        Toast.show({
            type: 'success',
            text1: 'Activo guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const updateActivo = (index, activoActualizado) => {
        setActivos((prev) =>
            prev.map((p, i) => (
                i === index ? activoActualizado : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Activo guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const { guardar, guardando } = useGuardarMovimientos(navigation, activos, insertActivos);

    useEffect(() => {

        if (
            activos.length === 0 &&
            !route.params?.activo
        ) {
            navigation.navigate('Añadir activos', {
                onAdd: addActivo,
                primeraEntrada: true
            });
        }

    }, [
        activos.length,
        route.params?.gasto,
        navigation
    ]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {activos.map((activo, index) => (
                <TouchableOpacity
                    key={`${activo.nomActivo}-${index}`}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir activos',
                            {
                                activo: activo,
                                index,
                                onUpdate: updateActivo,
                                primeraEntrada: false
                            })}>
                        <Text style={styles.textCard}>{activo.nomActivo}</Text>
                </TouchableOpacity>
            ))}

            <View style={styles.addIcono}>
                <TouchableOpacity
                    style={styles.icon}
                    activeOpacity={0.7}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir activos',
                            {
                                onAdd: addActivo,
                                primeraEntrada: false
                            })}>
                    <Ionicons
                        name="add"
                        size={25}
                        color={paleta.iconoNuevo}/>
                </TouchableOpacity>


                <Text style={styles.textNvProd}>Introducir nuevo producto</Text>

            </View>

            <TouchableOpacity
                disabled={guardando || !activos.length}
                onPress={guardar}
                style={styles.buttonGuardar}
                activeOpacity={0.8}>
                <Text style={styles.textGuardar}>{guardando ? 'Guardando…' : 'Guardar'}</Text>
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