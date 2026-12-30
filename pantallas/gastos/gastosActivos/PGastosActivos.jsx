import { useGuardarMovimientos } from '../../../src/utils/useGuardarMovimientos';
import ListaMovimientos from '../../../src/components/ListaMovimientos';

import { useState, useEffect } from 'react';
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
        <ListaMovimientos
            movimientos={activos}
            tipo="activo"
            concepto="activo"
            onEditar={(dato, index) => navigation.navigate('Añadir activos', {
                activo: dato, index, onUpdate: updateActivo, primeraEntrada: false,
            })}
            onAgregar={() => navigation.navigate('Añadir activos', {
                onAdd: addActivo, primeraEntrada: false,
            })}
            guardar={guardar}
            guardando={guardando}
        />
    );
}
