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



export default function PRegistroTerceros({ navigation, route, datos }) {

    const consulta = datos !== undefined;
    const { actualizarRegistro } = useRegistro();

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
        setTerceros((prev) =>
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
        if (consulta) return;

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
        consulta,
        terceros.length,
        route.params?.tercero,
        navigation
    ]);

    return (
        <ScrollView
            style={consulta && datos.length ? base.pantalla : styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {consulta && datos.length === 0 && <Text>No hay terceros registrados.</Text>}
            {(consulta ? datos : terceros).map((tercero, index) => (
                <TouchableOpacity
                    key={tercero.codTercero ?? index}
                    style={consulta ? [listas.botonMenu, listas.contenidoDatos] : styles.card}
                    accessibilityRole="button"
                    onPress={() => consulta
                        ? navigation.navigate('Datos tercero', { tercero })
                        : navigation.navigate(
                            'Añadir tercero',
                            {
                                tercero: tercero,
                                index,
                                onUpdate: updateTerceros,
                                primeraEntrada: false
                            })}>
                    {consulta ? (
                        <>
                            <View style={listas.fila}>
                                <Text style={listas.textoTarjetaCampo}>
                                    {[tercero.nomTercero, tercero.apellTercero].filter(Boolean).join(' ') || 'Tercero'}
                                </Text>
                                <Ionicons name="chevron-forward" size={20} color={paleta.gris} />
                            </View>
                            <Text style={listas.detalleDatos}>{tercero.dniTercero}</Text>
                            <Text style={listas.detalleDatos}>{tercero.correoTercero}</Text>
                            {tercero.asalariado ? <>
                                <Text style={listas.detalleDatos}>Salario anual: {tercero.salario ? tercero.salario + ' €' : 'Sin indicar'}</Text>
                                <Text style={listas.detalleDatos}>Horas al mes: {tercero.horario || 'Sin indicar'}</Text>
                            </> : <Text style={listas.detalleDatos}>No asalariado</Text>}
                        </>
                    ) : <Text style={styles.textCard}>{tercero.nomTercero}</Text>}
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