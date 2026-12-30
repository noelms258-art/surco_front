import { StyleSheet, Text, View } from 'react-native';
import { reportes } from '../styles/reportes';

export default function ResumenEconomico({ indicadores }) {
    return (
        <View style={styles.contenedor}>
            {[0, 2].map(inicio => (
                <View key={inicio} style={styles.fila}>
                    {indicadores.slice(inicio, inicio + 2).map(({ titulo, valor, nota }) => (
                        <View key={titulo} style={styles.tarjeta}>
                            <Text style={reportes.cardTitle}>{titulo}</Text>
                            <Text style={reportes.cardValue} numberOfLines={1} adjustsFontSizeToFit>
                                {valor}
                            </Text>
                            {nota}
                        </View>
                    ))}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    contenedor: { padding: reportes.cards.padding, gap: reportes.cards.gap },
    fila: { flexDirection: 'row', gap: reportes.cards.gap },
    tarjeta: { ...reportes.card, width: 'auto', flex: 1, minWidth: 0 },
});
