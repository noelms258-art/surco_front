import { Text, TouchableOpacity, View } from 'react-native';
import { base } from '../styles/base';
import { reportes } from '../styles/reportes';

const opciones = [
    { id: 'beneficio', nombre: 'Beneficio', flex: 32 },
    { id: 'rendimiento', nombre: 'Rendimiento', flex: 40 },
    { id: 'margen', nombre: 'Margen', flex: 28 },
];

export default function SelectorGrafica({ valor, onChange }) {
    return (
        <View style={reportes.tabs}>
            {opciones.map(({ id, nombre, flex }) => {
                const activo = valor === id;
                return (
                    <TouchableOpacity
                        key={id}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: activo }}
                        activeOpacity={0.9}
                        style={[reportes.tab, { flex }, activo && reportes.tabActivo]}
                        onPress={() => onChange(id)}>
                        <Text
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.85}
                            style={[reportes.textoTab, activo && base.textoTabActivo]}>
                            {nombre}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}
