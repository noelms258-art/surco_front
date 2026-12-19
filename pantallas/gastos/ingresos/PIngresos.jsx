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
import { insertIngresos } from '../../../src/services/ingresosService';


export default function PIngresos({ navigation, route }) {

    const [ingresos, setIngresos] = useState([]);

    const addIngreso = (ingreso) => {
        setIngresos((prev) => [...prev, ingreso]);

        Toast.show({
            type: 'success',
            text1: 'Ingreso guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const updateIngreso = (index, ingresoActualizado) => {
        setIngresos((prev) =>
            prev.map((p, i) => (
                i === index ? ingresoActualizado : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Ingreso guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const guardar = async () => {
        try {
            await insertIngresos(ingresos);

            navigation.navigate('Gastos', { guardado: true });

        } catch (error) {
            mostrarError("Ha ocurrido un error al insertar los ingresos")
            console.log('Error al insertar ingresos:', error);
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

        if (ingresos.length === 0 && !route.params?.ingreso) {
            navigation.navigate('Añadir ingreso', {
                onAdd: addIngreso,
                primeraEntrada: true
            });
        }

    }, [ingresos.length, route.params?.ingreso, navigation]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {ingresos.map((ingreso, index) => (
                <TouchableOpacity
                    key={`${ingreso.nomIngreso}-${index}`}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir ingreso',
                            {
                                ingreso: ingreso,
                                index,
                                onUpdate: updateIngreso,
                                primeraEntrada: false
                            })}>
                    <Text style={styles.textCard}>{ingreso.nomIngreso}</Text>
                    {ingreso.nomCultivo && <Text style={styles.textCard}>{ingreso.nomCampo} · {ingreso.nomCultivo}</Text>}
                </TouchableOpacity>
            ))}

            <View style={styles.addIcono}>
                <TouchableOpacity
                    style={styles.icon}
                    activeOpacity={0.7}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir ingreso',
                            {
                                onAdd: addIngreso,
                                primeraEntrada: false
                            })}>
                    <Ionicons
                        name="add"
                        size={25}
                        color={paleta.iconoNuevo} />
                </TouchableOpacity>


                <Text style={styles.textNvProd}>Introducir nuevo ingreso</Text>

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
    card: base.tarjeta,
    textCard: listas.textoTarjeta,
    addIcono: listas.agregar,
    icon: listas.icono,
    textNvProd: listas.textoNuevo,
    buttonGuardar: formularios.guardar,
    textGuardar: formularios.textoGuardar,

});