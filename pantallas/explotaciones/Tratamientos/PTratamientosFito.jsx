import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { listas } from '../../../src/styles/listas';
import { paleta } from '../../../src/styles/paleta';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView} from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { insertTratamiento } from '../../../src/services/tratamientosService';


export default function PTratamientosFito({ navigation, route }) {

    const [tratamientos, setTratamientos] = useState([]);

    const [guardando, setGuardando] = useState(false);
    const enviando = useRef(false);
    const addTratamiento = (trat) => {
        setTratamientos((prev) => [...prev, trat]);

        Toast.show({
            type: 'success',
            text1: 'Añadido a la lista pendiente',
            visibilityTime: 2000,
        });
    };

    const updateTratamiento = (index, tratamientoActu) => {
        setTratamientos((prev) =>
            prev.map((p, i) => (
                i === index ? tratamientoActu : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Cambios pendientes de guardar',
            visibilityTime: 2000,
        });
    };

    const guardar = async () => {
        if (enviando.current || !tratamientos.length) return;
        enviando.current = true;
        setGuardando(true);
        try {
            await insertTratamiento(tratamientos, route.params?.codCampo);

            navigation.popTo('Campo', { guardado: true }, { merge: true });

        } catch (error) {
            Toast.show({type: 'error', text1: 'No se ha guardado', text2: error.message});
            enviando.current = false;
            setGuardando(false);
        }
    };

    useEffect(() => {

        if (tratamientos.length === 0 && !route.params?.tratamiento) {
            navigation.navigate('Añadir Tratamientos', {
                codCampo: route.params.codCampo, onAdd: addTratamiento,
                primeraEntrada: true
            });
        }

    }, [tratamientos.length, route.params?.tratamiento, navigation]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {tratamientos.map((tratamiento, index) => (
                <TouchableOpacity
                    disabled={guardando} key={`${tratamiento.codGasto}-${index}`}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir Tratamientos',
                            {
                                codCampo: route.params.codCampo, trat: tratamiento,
                                pendientes: tratamientos.filter((_, i) => i !== index),
                                index,
                                onUpdate: updateTratamiento,
                                primeraEntrada: false
                            })}>
                    <Text style={styles.textCard}>{tratamiento.nomProd}</Text>
                    <Text>{tratamiento.cantTrat} {tratamiento.unidad} · {tratamiento.fechaTrat}</Text>
                    <Text>{tratamiento.aplicacionManual ? 'Manual' : tratamiento.nomActivo}</Text>
                </TouchableOpacity>
            ))}

            <View style={styles.addIcono}>
                <TouchableOpacity
                    disabled={guardando} style={styles.icon}
                    activeOpacity={0.7}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir Tratamientos',
                            {
                                codCampo: route.params.codCampo, onAdd: addTratamiento,
                                pendientes: tratamientos,
                                primeraEntrada: false
                            })}>
                    <Ionicons
                        name="add"
                        size={25}
                        color={paleta.iconoNuevo} />
                </TouchableOpacity>


                <Text style={styles.textNvProd}>Introducir nuevo tratamiento</Text>

            </View>

            <TouchableOpacity
                disabled={guardando || !tratamientos.length} onPress={guardar}
                style={styles.buttonGuardar}
                activeOpacity={0.8}>
                <Text style={styles.textGuardar}>{guardando ? 'Guardando…' : 'Guardar tratamientos (' + tratamientos.length + ')'}</Text>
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
