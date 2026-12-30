import { StyleSheet, Text } from 'react-native';
import { paleta } from '../styles/paleta';

export function Obligatorio() {
    return <Text style={styles.marca} accessibilityLabel="obligatorio">{' *'}</Text>;
}

export function LeyendaObligatorios() {
    return (
        <Text style={styles.leyenda} accessibilityLabel="Los campos marcados con asterisco son obligatorios">
            Los campos marcados con<Obligatorio /> son obligatorios.
        </Text>
    );
}

const styles = StyleSheet.create({
    marca: { color: paleta.error, fontWeight: '700' },
    leyenda: { color: paleta.textoMedio, fontSize: 13, marginBottom: 10 },
});
