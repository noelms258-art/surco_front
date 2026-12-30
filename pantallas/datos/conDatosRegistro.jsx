import { useCallback, useState } from 'react';
import { ActivityIndicator, Button, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getDatosRegistro } from '../../src/services/registroService';
import { base } from '../../src/styles/base';
import { paleta } from '../../src/styles/paleta';

// Solo las rutas de Datos envuelven el formulario con esta consulta.
export function conDatosRegistro(Formulario, apartado) {
    return function ConsultaRegistro(props) {
        const [datos, setDatos] = useState(null);
        const [error, setError] = useState(false);
        const [intento, setIntento] = useState(0);

        useFocusEffect(useCallback(() => {
            let vigente = true;
            setDatos(null);
            setError(false);
            getDatosRegistro(apartado).then(resultado => {
                if (vigente) setDatos(resultado);
            }).catch(() => {
                if (vigente) setError(true);
            });
            return () => { vigente = false; };
        }, [intento]));

        if (error) {
            return (
                <View style={base.pantallaConMargen}>
                    <Text>No se pudieron cargar los datos.</Text>
                    <Button title="Reintentar" color={paleta.primario}
                        onPress={() => setIntento(n => n + 1)} />
                </View>
            );
        }
        if (datos === null) {
            return <ActivityIndicator style={base.pantalla} color={paleta.primario} />;
        }
        return <Formulario {...props} datos={datos} />;
    };
}
