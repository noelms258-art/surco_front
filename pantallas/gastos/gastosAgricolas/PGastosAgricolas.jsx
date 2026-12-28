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
import { insertGastosAgricolas } from '../../../src/services/gastosService';
import Toast from 'react-native-toast-message';


export default function PGastosAgricolas({ navigation, route }) {

    const [productos, setProductos] = useState([]);

    const addProducto = (gasto) => {
        setProductos((prev) => [...prev, gasto]);

        Toast.show({
            type: 'success',
            text1: 'Producto guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const updateProducto = (index, gastoActualizado) => {
        setProductos((prev) =>
            prev.map((p, i) => (
                i === index ? gastoActualizado : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Producto guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const { guardar, guardando } = useGuardarMovimientos(navigation, productos, insertGastosAgricolas);

    useEffect(() => {

        if (
            productos.length === 0 &&
            !route.params?.gasto
        ) {
            navigation.navigate('Añadir Producto', {
                onAdd: addProducto,
                primeraEntrada: true
            });
        }

    }, [
        productos.length,
        route.params?.gasto,
        navigation
    ]);

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {productos.map((prod, index) => (
                <TouchableOpacity
                    key={`${prod.nomProd}-${index}`}
                    style={styles.card}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir Producto',
                            {
                                gasto: prod,
                                index,
                                onUpdate: updateProducto,
                                primeraEntrada: false
                            })}>
                        <Text style={styles.textCard}>{prod.nomProd}</Text>
                </TouchableOpacity>
            ))}

            <View style={styles.addIcono}>
                <TouchableOpacity
                    style={styles.icon}
                    activeOpacity={0.7}
                    onPress={() =>
                        navigation.navigate(
                            'Añadir Producto',
                            {
                                onAdd: addProducto,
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
                disabled={guardando || !productos.length}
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