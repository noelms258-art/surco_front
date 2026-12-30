import { useGuardarMovimientos } from '../../../src/utils/useGuardarMovimientos';
import ListaMovimientos from '../../../src/components/ListaMovimientos';

import { useState, useEffect } from 'react';
import { insertGastos } from '../../../src/services/gastosService';
import Toast from 'react-native-toast-message';


export default function PGastosAdministrativos({ navigation, route }) {

    const [gastos, setGastos] = useState([]);

    const addGasto = (gasto) => {
        setGastos((prev) => [...prev, gasto]);

        Toast.show({
            type: 'success',
            text1: 'Gasto guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const updateGasto = (index, gastoActualizado) => {
        setGastos((prev) =>
            prev.map((p, i) => (
                i === index ? gastoActualizado : p
            ))
        );

        Toast.show({
            type: 'success',
            text1: 'Gasto guardado correctamente',
            visibilityTime: 2000,
        });
    };

    const { guardar, guardando } = useGuardarMovimientos(navigation, gastos, insertGastos);

    useEffect(() => {

        if (gastos.length === 0 && !route.params?.gasto) {
            navigation.navigate('Añadir Gastos Administrativos', {
                onAdd: addGasto,
                primeraEntrada: true
            });
        }

    }, [gastos.length, route.params?.gasto, navigation]);

    return (
        <ListaMovimientos
            movimientos={gastos}
            tipo="administrativo"
            concepto="gasto"
            onEditar={(dato, index) => navigation.navigate('Añadir Gastos Administrativos', {
                gasto: dato, index, onUpdate: updateGasto, primeraEntrada: false,
            })}
            onAgregar={() => navigation.navigate('Añadir Gastos Administrativos', {
                onAdd: addGasto, primeraEntrada: false,
            })}
            guardar={guardar}
            guardando={guardando}
        />
    );
}
