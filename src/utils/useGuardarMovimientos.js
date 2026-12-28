import { useRef, useState } from 'react';
import { Alert } from 'react-native';

export function useGuardarMovimientos(navigation, movimientos, insertar) {
    const enviando = useRef(false);
    const [guardando, setGuardando] = useState(false);

    const guardar = async () => {
        if (enviando.current || !movimientos.length) return;
        enviando.current = true;
        setGuardando(true);
        try {
            const respuesta = await insertar(movimientos);
            if (!respuesta?.ok) throw new Error('No se pudo confirmar el guardado.');
            navigation.popTo('Gastos', { guardado: true }, { merge: true });
        } catch (error) {
            enviando.current = false;
            setGuardando(false);
            Alert.alert('No se pudo confirmar el guardado', error.message);
        }
    };
    return { guardar, guardando };
}
