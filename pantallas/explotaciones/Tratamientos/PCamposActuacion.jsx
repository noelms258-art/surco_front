import { Obligatorio } from '../../../src/components/Obligatorio';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { base } from '../../../src/styles/base';
import { formularios as f } from '../../../src/styles/formularios';
import { paleta as p } from '../../../src/styles/paleta';

export const fechaLocal = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
export const decimal = valor => String(valor).replace('.', ',');
export const numero = valor => /^\d+(?:[.,]\d+)?$/.test(valor) ? Number(String(valor).replace(',', '.')) : 0;
export const positivo = (valor, decimales) => numero(valor) > 0 && Number.isFinite(numero(valor))
    && (String(valor).split(/[.,]/)[1]?.length ?? 0) <= decimales;

export function Fecha({ titulo, valor, cambiar }) {
    const [visible, mostrar] = useState(false);
    const fecha = new Date(valor + 'T12:00:00');
    return <View style={base.flexible}>
        <Text style={f.etiqueta}>{titulo}<Obligatorio /></Text>
        {Platform.OS === 'web'
            ? <input type="date" value={valor} onChange={e => e.target.value && cambiar(e.target.value)} />
            : <Pressable style={f.entrada} onPress={() => mostrar(true)}>
                <Text>{fecha.toLocaleDateString('es-ES')}</Text>
            </Pressable>}
        {visible && <DateTimePicker value={fecha} mode="date" onChange={(_, d) => {
            mostrar(false);
            if (d) cambiar(fechaLocal(d));
        }} />}
    </View>;
}

export function Cantidad({ etiqueta, valor, cambiar }) {
    return <TextInput accessibilityLabel={etiqueta} style={[f.entrada, s.numero]} keyboardType="decimal-pad"
        placeholder="0,00" placeholderTextColor={p.placeholder} value={valor ?? ''} onChangeText={cambiar} />;
}

export function Superficies({ datos, areas, cambiar, total, excedido, titulo, resumen }) {
    return (
        <View style={s.tarjeta}>
            <Text style={f.etiquetaCampo}>{titulo}<Obligatorio /></Text>
            {!datos.cultivos.length && <Text style={s.error}>El campo no tiene cultivos registrados.</Text>}
            {datos.cultivos.map(({ codigo, nombre }) => {
                const marcado = areas[codigo] !== undefined;
                return <View style={s.fila} key={codigo}>
                    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: marcado }}
                        style={[base.flexible, s.fila]} onPress={() => {
                            const nuevas = { ...areas };
                            if (marcado) delete nuevas[codigo];
                            else nuevas[codigo] = '';
                            cambiar({ areas: nuevas });
                        }}>
                        <MaterialCommunityIcons name={marcado ? 'checkbox-marked' : 'checkbox-blank-outline'}
                            size={24} color={p.primario} />
                        <Text style={base.flexible}>{nombre}{marcado && <Obligatorio />}</Text>
                    </Pressable>
                    {marcado && <>
                        <Cantidad etiqueta={'Hectáreas de ' + nombre} valor={areas[codigo]}
                            cambiar={a => cambiar({ areas: { ...areas, [codigo]: a } })} />
                        <Text>ha</Text>
                    </>}
                </View>;
            })}
            <Text style={excedido ? s.error : f.etiquetaCampo}>{resumen} · {decimal(total)} de {decimal(datos.superficie)} ha</Text>
        </View>
    );
}

export const s = StyleSheet.create({
    bloque: { gap: 16 },
    titulo: { fontSize: 21, fontWeight: '700', color: p.primario },
    fila: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    tarjeta: { backgroundColor: p.superficie, borderRadius: 12, padding: 14, gap: 14 },
    activo: { borderColor: p.primario, backgroundColor: p.accion },
    numero: { width: 100, textAlign: 'right', color: p.texto },
    error: { color: p.error, fontWeight: '600' },
});
