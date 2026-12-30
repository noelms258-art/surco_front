import { useGuardarMovimientos } from '../../../src/utils/useGuardarMovimientos';
import ListaMovimientos from '../../../src/components/ListaMovimientos';
import { useState, useEffect } from 'react';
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

    const { guardar, guardando } = useGuardarMovimientos(navigation, ingresos, insertIngresos);

    useEffect(() => {

        if (ingresos.length === 0 && !route.params?.ingreso) {
            navigation.navigate('Añadir ingreso', {
                onAdd: addIngreso,
                primeraEntrada: true
            });
        }

    }, [ingresos.length, route.params?.ingreso, navigation]);

    return (
        <ListaMovimientos
            movimientos={ingresos}
            tipo="ingreso"
            concepto="undefined"
            onEditar={(dato, index) => navigation.navigate('Añadir ingreso', {
                ingreso: dato, index, onUpdate: updateIngreso, primeraEntrada: false,
            })}
            onAgregar={() => navigation.navigate('Añadir ingreso', {
                onAdd: addIngreso, primeraEntrada: false,
            })}
            guardar={guardar}
            guardando={guardando}
        />
    );
}
