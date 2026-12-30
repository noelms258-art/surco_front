import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { base } from '../styles/base';
import { formularios } from '../styles/formularios';
import { listas } from '../styles/listas';
import { paleta } from '../styles/paleta';
import { resumenMovimientos } from '../utils/resumenMovimientos';

export default function ListaMovimientos({
    movimientos, tipo, concepto, onEditar, onAgregar, guardar, guardando,
}) {
    const { filas, total } = resumenMovimientos(tipo, movimientos);
    return (
        <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido}
            showsVerticalScrollIndicator persistentScrollbar>
            {movimientos.map((dato, index) => {
                const nombre = dato.nomGasto ?? dato.nomProd ?? dato.nomActivo ?? dato.nomIngreso;
                return (
                    <TouchableOpacity key={index} style={styles.fila} accessibilityRole="button"
                        accessibilityHint="Editar movimiento" disabled={guardando}
                        onPress={() => onEditar(dato, index)}>
                        <View style={base.flexible}>
                            <Text style={listas.textoTarjeta} numberOfLines={2}>{nombre}</Text>
                            {!!dato.nomCultivo && (
                                <Text style={listas.descripcion} numberOfLines={2}>
                                    {dato.nomCampo} · {dato.nomCultivo}
                                </Text>
                            )}
                        </View>
                        <Text style={styles.importe} numberOfLines={1} adjustsFontSizeToFit>{filas[index]}</Text>
                        <Ionicons name="chevron-forward" size={18} color={paleta.grisOscuro} />
                    </TouchableOpacity>
                );
            })}
            <View style={listas.agregar}>
                <TouchableOpacity style={listas.icono} activeOpacity={0.7} disabled={guardando}
                    accessibilityRole="button" accessibilityLabel={'Añadir ' + concepto} onPress={onAgregar}>
                    <Ionicons name="add" size={25} color={paleta.iconoNuevo} />
                </TouchableOpacity>
                <Text style={listas.textoNuevo}>Introducir nuevo {concepto}</Text>
            </View>
            <View style={styles.resumen}>
                <Text style={styles.titulo}>{tipo === 'ingreso' ? 'Total bruto' : 'Total'}</Text>
                <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit>{total}</Text>
            </View>
            <TouchableOpacity disabled={guardando || !movimientos.length} onPress={guardar}
                style={formularios.guardar} activeOpacity={0.8}>
                <Text style={formularios.textoGuardar}>{guardando ? 'Guardando…' : 'Guardar'}</Text>
            </TouchableOpacity>
            <Toast />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    pantalla: { ...base.pantalla, paddingHorizontal: 12 },
    contenido: { ...base.contenido, gap: 8 },
    fila: {
        flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48,
        padding: 12, borderRadius: 8, backgroundColor: paleta.superficie,
    },
    importe: { maxWidth: '46%', fontWeight: '700', color: paleta.texto },
    resumen: {
        flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12,
        backgroundColor: paleta.verdeClaro, borderRadius: 8, marginBottom: 8,
    },
    titulo: { fontWeight: '600', color: paleta.texto },
    total: { flex: 1, textAlign: 'right', fontWeight: 'bold', fontSize: 18, color: paleta.primario },
});
