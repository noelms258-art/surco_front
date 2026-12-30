import { SistemaRiego } from './PCamposFertilizacion';
import { LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { base } from '../../../src/styles/base';
import { formularios as f } from '../../../src/styles/formularios';
import { paleta as p } from '../../../src/styles/paleta';
import { getOpcionesRiego, guardarRiego, guardarFertilizacion } from '../../../src/services/tratamientosService';
import { nuevaSolicitud, superficie, clavePendientes, datosAgua, validarCampo } from '../../../src/utils/fertilizacion';
import { Fecha, Superficies, fechaLocal, decimal, positivo, s } from './PCamposActuacion';
import { Entrada, Eleccion, useSelectores } from './PCamposFertilizacion';

export default function PAñadiRiego({ navigation, route }) {
    const { codCampo, nomCampo, desdeAbono, abono } = route.params;
    const clave = 'surco:riego:v1:' + codCampo;
    const [datos, setDatos] = useState(null);
    const [fallo, setFallo] = useState(false);
    const [intento, reintentar] = useState(0);
    const [mensaje, informar] = useState('');
    const [guardando, guardarEnCurso] = useState(false);
    const [form, setForm] = useState(null);
    const [vinculo, vincular] = useState(null);
    const [anadir, seleccionar] = useState(false);
    const bloqueo = useRef(false);
    const { fuera, picker } = useSelectores('sistema');

    useEffect(() => {
        let activo = true;
        setFallo(false);
        Promise.all([getOpcionesRiego(codCampo), desdeAbono ? null : AsyncStorage.getItem(clave)]).then(([opciones, texto]) => {
            if (!activo) return;
            const hoy = fechaLocal(new Date());
            const areas = {};
            if (opciones.cultivos.length === 1) areas[opciones.cultivos[0].codigo] = decimal(opciones.superficie ?? '');
            const previo = texto ? JSON.parse(texto) : null;
            setForm({ inicio: hoy, fin: hoy, areas, agua: '', unidad: 'm³',
                nitrico: '', fosforo: '', idSolicitud: nuevaSolicitud(), ...(desdeAbono || previo?.riego || previo),
                sistema: opciones.codSistemaRiego ?? (desdeAbono || previo?.riego || previo)?.sistema ?? null });
            if (previo?.abono) {
                vincular(previo.abono);
                seleccionar(true);
            }
            setDatos(opciones);
        }).catch(() => { if (activo) setFallo(true); });
        return () => { activo = false; };
    }, [codCampo, clave, intento, desdeAbono]);

    useEffect(() => {
        if (abono) {
            vincular(abono);
            seleccionar(true);
            informar('');
        }
    }, [abono]);

    if (fallo) return <Pressable style={base.pantallaConMargen} onPress={() => reintentar(intento + 1)}>
        <Text style={s.error}>No se pudo abrir el riego. Pulsa para reintentar.</Text>
    </Pressable>;
    if (!datos) return <ActivityIndicator style={base.flexible} color={p.primario} />;

    const cambiar = cambios => {
        informar('');
        setForm(actual => ({ ...actual, ...cambios }));
    };
    const { inicio, fin, areas, idSolicitud } = form;
    const total = superficie(areas);
    const comunes = { inicio, fin, areas, ...datosAgua(form) };

    function validar() {
        const aviso = validarCampo(form, datos);
        if (aviso) return aviso;
        if (!datos.sistemas.some(x => String(x.codSistemaRiego) === form.sistema)) return 'Selecciona el sistema de riego.';
        if (!positivo(form.agua, 3)) return 'Indica el volumen de agua con hasta tres decimales.';
        if ((desdeAbono || anadir) && ![form.nitrico, form.fosforo].every(x => /^\d{1,10}([.,]\d{1,6})?$/.test(x)))
            return 'Indica las dos concentraciones del agua en mg/L.';
        return '';
    }

    async function abrirAbono() {
        const aviso = validar();
        if (aviso) return informar(aviso);
        try {
            const texto = await AsyncStorage.getItem(clavePendientes(codCampo));
            const lote = texto && JSON.parse(texto);
            const pendientes = Array.isArray(lote) ? lote : lote ? [{ form: lote }] : [];
            navigation.push('Añadir fertilización', {
                codCampo, nomCampo, desdeRiego: comunes, fertilizacion: vinculo?.form,
                pendientes, posicion: pendientes.length
            });
        } catch {
            informar('No se pudieron leer las fertilizaciones pendientes.');
        }
    }

    async function guardar() {
        if (bloqueo.current) return;
        const aviso = validar();
        if (aviso) return informar(aviso);
        if (desdeAbono) {
            navigation.popTo('Añadir fertilización', { aguaVinculada: datosAgua(form) }, { merge: true });
            return;
        }
        if (anadir && !vinculo) return informar('Añade los fertilizantes antes de guardar.');
        bloqueo.current = true;
        guardarEnCurso(true);
        try {
            const riego = { ...comunes, idSolicitud };
            await AsyncStorage.setItem(clave, JSON.stringify({ riego, abono: anadir ? vinculo : null }));
            if (anadir) await guardarFertilizacion(codCampo, { ...vinculo.form, ...riego });
            else await guardarRiego(codCampo, riego);
            await AsyncStorage.removeItem(clave);
            navigation.popTo('Campo', { guardado: true }, { merge: true });
        } catch (e) {
            informar(e.message || 'No se pudo confirmar el guardado.');
        } finally {
            bloqueo.current = false;
            guardarEnCurso(false);
        }
    }

    return <ScrollView style={base.pantallaConMargen} contentContainerStyle={[base.contenido, s.bloque]}
        keyboardShouldPersistTaps="handled" nestedScrollEnabled {...fuera}>
        <Text style={s.titulo}>{nomCampo || 'Añadir riego'}</Text>
        <LeyendaObligatorios />
        {desdeAbono ? <Text style={f.etiquetaCampo}>Datos de la fertilización · {inicio} – {fin} · {decimal(total)} ha</Text> : <>
            <View style={s.fila}>
                <Fecha titulo="Fecha de inicio" valor={inicio} cambiar={d => cambiar({ inicio: d, fin: fin === inicio || fin < d ? d : fin })} />
                <Fecha titulo="Fecha de fin" valor={fin} cambiar={d => cambiar({ fin: d })} />
            </View>
            <Superficies datos={datos} areas={areas} cambiar={cambiar} total={total} excedido={total > Number(datos.superficie)}
                titulo="Superficie regada por cultivo" resumen="Total regado" />
        </>}
        <SistemaRiego datos={datos} control={picker('sistema')} valor={form.sistema}
                cambiar={sistema => cambiar({ sistema })} recordar />
        <Entrada obligatorio titulo="Cantidad de agua" numerica valor={form.agua} cambiar={agua => cambiar({ agua })} />
        <Eleccion obligatorio titulo="Unidad" opciones={[['m³','m³'],['L','L']]} valor={form.unidad} cambiar={unidad => cambiar({ unidad })} />
        {!desdeAbono && <Eleccion titulo="¿Añades fertilizantes?" valor={anadir} cambiar={v => { informar(''); seleccionar(v); }} />}
        {(desdeAbono || anadir) && <View style={s.tarjeta}>
            <Entrada obligatorio titulo="Nitrógeno nítrico (mg/L)" numerica valor={form.nitrico} cambiar={nitrico => cambiar({ nitrico })} />
            <Entrada obligatorio titulo="P₂O₅ soluble (mg/L)" numerica valor={form.fosforo} cambiar={fosforo => cambiar({ fosforo })} />
            {!desdeAbono && <>
                {!!vinculo && <Text style={f.textoInfo}>{vinculo.resumen}</Text>}
                <Pressable style={[f.entrada, s.activo]} disabled={guardando} onPress={abrirAbono}>
                    <Text style={f.etiquetaCampo}>{vinculo ? 'Editar fertilizantes' : '＋ Añadir fertilizantes'}</Text>
                </Pressable>
            </>}
        </View>}
        {!!mensaje && <Text accessibilityLiveRegion="polite" style={s.error}>{mensaje}</Text>}
        <Pressable disabled={guardando} onPress={guardar} style={f.guardar}>
            <Text style={f.textoGuardar}>{guardando ? 'Guardando…' : desdeAbono ? 'Confirmar riego' : anadir ? 'Guardar fertirrigación' : 'Guardar riego'}</Text>
        </Pressable>
        <Pressable style={f.cancelar} disabled={guardando} onPress={() => navigation.goBack()}>
            <Text style={f.textoCancelar}>Cancelar</Text>
        </Pressable>
    </ScrollView>;
}
