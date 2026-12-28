import { useMemo, useState } from 'react';
import { Pressable, Text, View, TextInput } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';
import { formularios as f } from '../../../src/styles/formularios';
import { base } from '../../../src/styles/base';
import { s } from './PCamposActuacion';

export function useSelectores(...claves) {
    const [abierto, abrir] = useState(null);
    const nombres = claves.join(',');
    const controles = useMemo(() => Object.fromEntries(nombres.split(',').map(id => [
        id, visible => abrir(prev => visible ? id : prev === id ? null : prev)
    ])), [nombres]);
    return {
        fuera: cerrarSelectoresFuera(...Object.values(controles)),
        picker: id => ({ ...selectorProps(controles[id]), open: abierto === id, setOpen: controles[id] })
    };
}

export const items = (lista, clave) => lista.map(x => ({
    value: String(x['cod' + clave]), label: x['nom' + clave].trim()
}));

export function Selector({ titulo, opciones, valor, cambiar, control, multiple = false }) {
    return <View>
        <Text style={f.etiqueta}>{titulo}</Text>
        <DropDownPicker {...control} items={opciones} value={valor ?? null}
            multiple={multiple} mode={multiple ? 'BADGE' : 'SIMPLE'} badgeProps={{ activeOpacity: 0.7 }}
            setValue={fn => cambiar(typeof fn === 'function' ? fn(valor) : fn)}
            placeholder={multiple ? 'Selecciona una o varias' : 'Selecciona una opción'} />
    </View>;
}

export function Eleccion({ titulo, valor, cambiar, opciones = [[true,'Sí'],[false,'No']] }) {
    return <View>
        <Text style={f.etiqueta}>{titulo}</Text>
        <View style={s.fila}>{opciones.map(([id, texto]) =>
            <Pressable key={texto} accessibilityRole="radio" accessibilityState={{checked: valor === id}}
                onPress={() => cambiar(id)} style={[base.flexible, f.entrada, valor === id && s.activo]}>
                <Text style={f.etiquetaCampo}>{texto}</Text>
            </Pressable>)}</View>
    </View>;
}

export function Entrada({ titulo, valor, cambiar, numerica = false }) {
    return <View>
        <Text style={f.etiqueta}>{titulo}</Text>
        <TextInput style={f.entrada} accessibilityLabel={titulo} value={valor ?? ''}
            keyboardType={numerica ? 'decimal-pad' : 'default'} onChangeText={cambiar} />
    </View>;
}
