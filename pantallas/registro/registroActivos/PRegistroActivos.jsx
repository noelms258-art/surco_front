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


export default function PRegistroActivos({ navigation, route, datos }) {

    const consulta = datos !== undefined;
    const { actualizarRegistro } = useRegistro();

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

    const guardar = async () => {
        
        actualizarRegistro({
            activos: activos
        });

        navigation.navigate('Registro terceros');
    };

    useEffect(() => {
        if (consulta) return;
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
        consulta,
        activos.length,
        route.params?.gasto,
        navigation
    ]);

    return (
        <ScrollView
            style={consulta && datos.length ? base.pantalla : styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {consulta && datos.length === 0 && <Text>No hay activos registrados.</Text>}
            {(consulta ? datos : activos).map((activo, index) => (
                <TouchableOpacity
                    key={activo.codActivo ?? index}
                    style={consulta ? [listas.botonMenu, listas.contenidoDatos] : styles.card}
                    accessibilityRole="button"
                    onPress={() => consulta
                        ? navigation.navigate('Datos activo', { activo })
                        : navigation.navigate(
                            'Añadir activos',
                            {
                                activo: activo,
                                index,
                                onUpdate: updateActivo,
                                primeraEntrada: false
                            })}>
                    {consulta ? (
                        <View style={listas.fila}>
                            <Text style={listas.textoTarjetaCampo}>{activo.nomActivo || 'Activo'}</Text>
                            <Ionicons name="chevron-forward" size={20} color={paleta.gris} />
                        </View>
                    ) : <Text style={styles.textCard}>{activo.nomActivo}</Text>}
                    {!!activo.codRoma && <Text style={consulta ? listas.detalleDatos : undefined}>Código ROMA: {activo.codRoma}</Text>}
                    {consulta && (
                        <>
                            <Text style={consulta ? listas.detalleDatos : undefined}>Importe: {activo.txtImp ? activo.txtImp + ' €' : 'Sin indicar'}</Text>
                            <Text style={consulta ? listas.detalleDatos : undefined}>Vida útil: {activo.txtVidaUtil ? activo.txtVidaUtil + ' años' : 'Sin indicar'}</Text>
                            <Text style={consulta ? listas.detalleDatos : undefined}>Compra: {activo.fechaActivo?.split('-').reverse().join('/') || 'Sin indicar'}</Text>
                        </>
                    )}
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


                        <Text style={styles.textNvProd}>Introducir nuevo activo</Text>

                    </View>

                    <TouchableOpacity
                        onPress={guardar}
                        style={styles.buttonGuardar}
                        activeOpacity={0.8}>
                        <Text style={styles.textGuardar}> Guardar </Text>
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