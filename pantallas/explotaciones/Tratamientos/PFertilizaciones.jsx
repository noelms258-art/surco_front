import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { base } from '../../../src/styles/base';
import { listas } from '../../../src/styles/listas';
import { formularios as f } from '../../../src/styles/formularios';
import { paleta } from '../../../src/styles/paleta';
import { guardarFertilizacion } from '../../../src/services/tratamientosService';
import { clavePendientes, nuevaSolicitud, superficie, verde } from '../../../src/utils/fertilizacion';

export default function PFertilizaciones({ navigation, route }) {
    const { codCampo, nomCampo } = route.params;
    const clave = clavePendientes(codCampo);
    const [pendientes, setPendientes] = useState(null);
    const [error, informar] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [quitar, confirmar] = useState(null);
    const enviando = useRef(false);
    const primera = useRef(true);

    const abrir = useCallback((lista, posicion, primeraEntrada = false) => {
        navigation.navigate('Añadir fertilización', { codCampo, nomCampo, pendientes: lista, posicion, primeraEntrada });
    }, [navigation, codCampo, nomCampo]);

    useFocusEffect(useCallback(() => {
        let activo = true;
        informar('');
        confirmar(null);
        setPendientes(null);
        AsyncStorage.getItem(clave).then(texto => {
            if (!activo) return;
            const previo = texto && JSON.parse(texto);
            // Admitir los borradores individuales de la pantalla anterior.
            const lista = !previo ? [] : Array.isArray(previo) ? previo : [{
                form: { ...previo, idSolicitud: previo.idSolicitud || nuevaSolicitud() },
                resumen: 'Borrador recuperado'
            }];
            setPendientes(lista);
            if (primera.current && !lista.length) abrir(lista, 0, true);
            primera.current = false;
        }).catch(() => { if (activo) informar('No se pudo recuperar la lista de fertilizaciones.'); });
        return () => { activo = false; };
    }, [clave, abrir]));

    async function eliminar(i) {
        if (enviando.current) return;
        enviando.current = true;
        setGuardando(true);
        try {
            const lista = pendientes.filter((_, n) => n !== i);
            await AsyncStorage.setItem(clave, JSON.stringify(lista));
            setPendientes(lista);
            informar('');
            confirmar(null);
        } catch {
            informar('No se pudo quitar la fertilización.');
        } finally {
            enviando.current = false;
            setGuardando(false);
        }
    }

    async function guardar() {
        if (enviando.current || !pendientes?.length) return;
        enviando.current = true;
        setGuardando(true);
        informar('');
        try {
            // Persistir también el ID de los borradores antiguos antes de cualquier envío.
            await AsyncStorage.setItem(clave, JSON.stringify(pendientes));
            await guardarFertilizacion(codCampo, { fertilizaciones: pendientes.map(x => x.form) });
            await AsyncStorage.removeItem(clave);
            navigation.popTo('Campo', { guardado: true }, { merge: true });
        } catch (e) {
            informar(e.message || 'No se pudo confirmar el guardado.');
            enviando.current = false;
            setGuardando(false);
        }
    }

    if (!pendientes) return error ? <Text style={{ color: paleta.error }}>{error}</Text>
        : <ActivityIndicator style={base.flexible} color={paleta.primario} />;

    return <ScrollView style={base.pantallaConMargen} contentContainerStyle={base.contenido}>
        <Text style={f.etiquetaCampo}>{nomCampo} · Pendientes: {pendientes.length}</Text>
        {pendientes.map(({ form, resumen }, i) =>
            <View key={form.idSolicitud} style={base.tarjeta}>
              <Pressable disabled={guardando} accessibilityRole="button" onPress={() => abrir(pendientes, i)}>
                <Text style={listas.textoTarjeta}>{i + 1}. {verde(form) ? 'Abonado en verde' : resumen}</Text>
                <Text>{[...new Set([form.inicio, form.fin])].map(d => d.split('-').reverse().join('/')).join(' – ')}</Text>
                <Text>{String(superficie(form.areas)).replace('.', ',')} ha · Toca para editar</Text>
              </Pressable>
              <Pressable disabled={guardando} hitSlop={5} style={{ marginTop: 12 }}
                  onPress={() => quitar === i ? eliminar(i) : confirmar(i)}>
                  <Text style={{ color: paleta.error }}>{quitar === i ? 'Confirmar eliminación' : 'Quitar de la lista'}</Text>
              </Pressable>
              {quitar === i && <Pressable disabled={guardando} onPress={() => confirmar(null)} style={f.cancelar}>
                  <Text style={f.textoCancelar}>Cancelar</Text>
              </Pressable>}
            </View>
        )}
        <Pressable disabled={guardando} style={listas.agregar} onPress={() => abrir(pendientes, pendientes.length)}>
            <View style={listas.icono}><Ionicons name="add" size={25} color={paleta.iconoNuevo} /></View>
            <Text style={listas.textoNuevo}>Añadir otra fertilización</Text>
        </Pressable>
        <Text style={f.textoInfo}>Hasta confirmar la lista, las fertilizaciones solo se guardan en este dispositivo.</Text>
        {!!error && <Text accessibilityLiveRegion="polite" style={{ color: paleta.error }}>{error}</Text>}
        <Pressable disabled={guardando || !pendientes.length || quitar !== null} onPress={guardar}
            style={[f.guardar, !pendientes.length && { opacity: 0.5 }]}>
            <Text style={f.textoGuardar}>{guardando ? 'Guardando…' : 'Guardar fertilizaciones (' + pendientes.length + ')'}</Text>
        </Pressable>
    </ScrollView>;
}
