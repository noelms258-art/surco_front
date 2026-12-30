import { useGuardarMovimientos } from '../../../src/utils/useGuardarMovimientos';
import ListaMovimientos from '../../../src/components/ListaMovimientos';

import { useState, useEffect } from 'react';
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
        <ListaMovimientos
            movimientos={productos}
            tipo="agricola"
            concepto="producto"
            onEditar={(dato, index) => navigation.navigate('Añadir Producto', {
                gasto: dato, index, onUpdate: updateProducto, primeraEntrada: false,
            })}
            onAgregar={() => navigation.navigate('Añadir Producto', {
                onAdd: addProducto, primeraEntrada: false,
            })}
            guardar={guardar}
            guardando={guardando}
        />
    );
}
