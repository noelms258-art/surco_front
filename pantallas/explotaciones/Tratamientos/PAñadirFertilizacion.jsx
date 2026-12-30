import { SistemaRiego } from './PCamposFertilizacion';
import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { base } from '../../../src/styles/base';
import { paleta as p } from '../../../src/styles/paleta';
import { formularios as f } from '../../../src/styles/formularios';
import { getOpcionesFertilizacion } from '../../../src/services/tratamientosService';
import { Fecha, Superficies, fechaLocal, decimal, s } from './PCamposActuacion';
import { Entrada, Selector, Eleccion, items, useSelectores } from './PCamposFertilizacion';
import { datosAgua, validarCampo, clavePendientes, nuevaSolicitud, comprasDisponibles, verde, conAgua, superficie, validar, dosis, unidad } from '../../../src/utils/fertilizacion';
import PProductoFertilizacion from './PProductoFertilizacion';

const sinAgua = { sistema: null, agua: '', unidad: 'm³', nitrico: '', fosforo: '', regadio: false };
const sinAplicacion = { ...sinAgua, tipo: null, metodo: null, productos: [], regfer: '' };

function inicial(datos) {
    const hoy = fechaLocal(new Date());
    const areas = {};
    if (datos.cultivos.length === 1) areas[datos.cultivos[0].codigo] = decimal(datos.superficie ?? '');
    return { ...sinAplicacion, inicio: hoy, fin: hoy, areas, gestion: null, declara: null, practicas: [] };
}

export default function PAñadirFertilizacion({ route, navigation }) {
    const { codCampo, nomCampo, pendientes, posicion, desdeRiego, fertilizacion, aguaVinculada } = route.params;
    const previo = desdeRiego ? fertilizacion : pendientes[posicion]?.form;
    const [datos, setDatos] = useState(null);
    const [borrador, setForm] = useState(null);
    const [fallo, setFallo] = useState(false);
    const [intento, reintentar] = useState(0);
    const [indice, editar] = useState(null);
    const [error, informar] = useState('');
    const [guardando, guardarEnCurso] = useState(false);
    const enviando = useRef(false);
    const { fuera, picker } = useSelectores('practicas','tipo','metodo','sistema');

    useEffect(() => {
        let activo = true;
        setFallo(false);
        setDatos(null);
        getOpcionesFertilizacion(codCampo).then(data => {
            if (!activo) return;
            const baseForm = previo || inicial(data);
            setForm(desdeRiego ? { ...baseForm, ...desdeRiego, vincularRiego: true } : baseForm);
            setDatos({ ...data, compras: comprasDisponibles(data.compras, pendientes, posicion) });
        }).catch(() => { if (activo) setFallo(true); });
        return () => { activo = false; };
    }, [codCampo, intento, pendientes, posicion, previo, desdeRiego]);

    useEffect(() => {
        if (aguaVinculada) {
            setForm(actual => ({ ...actual, ...aguaVinculada, riegoConfirmado: true }));
            informar('');
        }
    }, [aguaVinculada]);

    if (fallo) return <Pressable style={base.pantallaConMargen} onPress={() => reintentar(intento + 1)}>
        <Text style={s.error}>No se pudieron cargar las opciones. Pulsa para reintentar.</Text>
    </Pressable>;
    if (!datos) return <ActivityIndicator style={base.flexible} color={p.primario} />;

    const form = datos.codSistemaRiego && conAgua(borrador)
        ? { ...borrador, sistema: datos.codSistemaRiego } : borrador;
    const { inicio, fin, areas, productos, metodo } = form;
    const total = superficie(areas);
    const esVerde = verde(form);
    const fertirriego = !!desdeRiego || form.vincularRiego || ['5','6'].includes(metodo);
    const metodos = items(datos.metodos, 'MetodoAplicacion').filter(x =>
        ['5','6'].includes(x.value) === Boolean(fertirriego));
    const cambiar = cambios => {
        informar('');
        setForm(prev => ({ ...prev, ...cambios }));
    };

    async function guardar() {
        if (enviando.current) return;
        if (fertirriego && !esVerde && !desdeRiego && !form.riegoConfirmado && !previo?.sistema)
            return informar('Añade el riego antes de guardar la fertirrigación.');
        const aviso = validar(form, datos);
        if (aviso) return informar(aviso);
        enviando.current = true;
        guardarEnCurso(true);
        try {
            const limpio = esVerde ? { ...form, ...sinAplicacion } : conAgua(form) ? form : { ...form, ...sinAgua };
            const resumen = limpio.productos.map(item => {
                const c = datos.compras.find(x => x.codGasto === item.codGasto);
                return c.nomProd + ' · ' + decimal(item.cantidad) + ' ' + unidad(c.unidad);
            }).join(' / ');
            if (desdeRiego) {
                navigation.popTo('Riego', { abono: { form: limpio, resumen } }, { merge: true });
                return;
            }
            const lista = [...pendientes];
            lista[posicion] = {
                form: { ...limpio, idSolicitud: previo?.idSolicitud || nuevaSolicitud() },
                resumen
            };
            await AsyncStorage.setItem(clavePendientes(codCampo), JSON.stringify(lista));
            navigation.goBack();
        } catch (e) {
            informar(e.message || 'No se pudo confirmar el guardado. Vuelve a intentarlo.');
        } finally {
            enviando.current = false;
            guardarEnCurso(false);
        }
    }

    return <ScrollView style={base.pantallaConMargen} contentContainerStyle={[base.contenido, s.bloque]}
        nestedScrollEnabled keyboardShouldPersistTaps="handled" {...fuera}>
        <Text style={s.titulo}>{nomCampo || 'Fertilización'}</Text>
        <LeyendaObligatorios />
        {desdeRiego ? <Text style={f.etiquetaCampo}>Datos del riego · {inicio} – {fin} · {decimal(total)} ha · {desdeRiego.agua} {desdeRiego.unidad}</Text> : <>
        <View style={s.fila}>
            <Fecha titulo="Fecha de inicio" valor={inicio} cambiar={d => cambiar({ inicio: d, fin: fin === inicio || fin < d ? d : fin })} />
            <Fecha titulo="Fecha de fin" valor={fin} cambiar={d => cambiar({ fin: d })} />
        </View>
        <Superficies datos={datos} areas={areas} cambiar={cambiar} total={total} excedido={total > Number(datos.superficie)}
            titulo="Superficie abonada por cultivo" resumen="Total abonado" />
        </>}
        <View style={s.tarjeta}>
            <Eleccion obligatorio titulo="¿Realizas una gestión sostenible de los insumos?" valor={form.gestion} cambiar={gestion => cambiar({ gestion })} />
            <Eleccion obligatorio titulo="¿Declaras buenas prácticas?" valor={form.declara}
                cambiar={declara => cambiar({ declara, practicas: declara ? form.practicas : [] })} />
            {form.declara && <Selector obligatorio titulo="Buenas prácticas" multiple control={picker('practicas')}
                opciones={items(datos.buenasPracticas,'BuenaPractica').filter(x => x.value !== '0' && (!desdeRiego || x.value !== '20'))}
                valor={form.practicas} cambiar={practicas => cambiar({ practicas })} />}
        </View>
        {esVerde ? <Text style={f.etiquetaCampo}>Abonado en verde. Se guardará sin productos ni datos de aplicación.</Text> : <>
            <Selector obligatorio titulo="Tipo de fertilización" control={picker('tipo')} opciones={items(datos.tipos,'TipoFertilizacion')}
                valor={form.tipo} cambiar={tipo => cambiar({ tipo })} />
            {!desdeRiego && <Eleccion obligatorio titulo="¿Es fertirrigación?" valor={Boolean(fertirriego)}
                cambiar={v => {
                    if (v !== Boolean(fertirriego)) cambiar({ ...sinAgua, metodo: null, vincularRiego: v, riegoConfirmado: false });
                }} />}
            <Selector obligatorio titulo="Método de aplicación" control={picker('metodo')} opciones={metodos}
                valor={metodo} cambiar={m => cambiar({ metodo: m })} />
            <View style={s.tarjeta}>
                <Text style={f.etiquetaCampo}>Productos aplicados ({productos.length})<Obligatorio /></Text>
                {productos.map((item, i) => {
                    const compra = datos.compras.find(c => c.codGasto === item.codGasto);
                    return <View key={item.codGasto}>
                        {compra ? <>
                            <Text style={f.etiqueta}>{compra.nomProd}</Text>
                            <Text style={f.textoInfo}>{decimal(item.cantidad)} {unidad(compra.unidad)} · {dosis(item.cantidad, total, compra.unidad) || 'Indica la superficie'}</Text>
                        </> : <Text style={s.error}>Compra #{item.codGasto} sin existencias o no disponible</Text>}
                        <View style={s.fila}>
                            <Pressable style={f.cancelar} onPress={() => editar(i)}><Text style={f.etiquetaCampo}>Editar</Text></Pressable>
                            <Pressable style={f.cancelar} onPress={() => cambiar({ productos: productos.filter((_, n) => n !== i) })}>
                                <Text style={s.error}>Quitar</Text>
                            </Pressable>
                        </View>
                    </View>;
                })}
                {datos.compras.some(c => !productos.some(x => x.codGasto === c.codGasto))
                    ? <Pressable style={[f.entrada, s.activo]} onPress={() => editar(productos.length)}>
                        <Text style={f.etiquetaCampo}>＋ Añadir fertilizante</Text>
                    </Pressable>
                    : <Text style={f.textoInfo}>{productos.length ? 'No quedan más compras disponibles.' : 'No tienes compras de fertilizantes con stock disponible.'}</Text>}
            </View>
            <Entrada titulo="Código REGFER de la empresa de servicios (si procede)" valor={form.regfer} cambiar={regfer => cambiar({ regfer })} />
            {!fertirriego && <Eleccion obligatorio titulo="¿Es de regadío?" valor={form.regadio} cambiar={regadio => cambiar({ regadio })} />}
            {fertirriego && !desdeRiego && <View style={s.tarjeta}>
                {!!form.sistema && <Text style={f.textoInfo}>{form.agua} {form.unidad} · {decimal(total)} ha</Text>}
                <Pressable style={[f.entrada, s.activo]} onPress={() => {
                    const aviso = validarCampo(form, datos);
                    if (aviso) return informar(aviso);
                    navigation.push('Riego', { codCampo, nomCampo, desdeAbono: { inicio, fin, areas, ...datosAgua(form) } });
                }}>
                    <Text style={f.etiquetaCampo}>{form.sistema ? 'Editar riego' : '＋ Añadir riego'}</Text>
                </Pressable>
            </View>}
            {!fertirriego && conAgua(form) && <View style={s.tarjeta}>
                <Text style={f.etiquetaCampo}>Agua de riego</Text>
                <SistemaRiego datos={datos} control={picker('sistema')} valor={form.sistema}
                cambiar={sistema => cambiar({ sistema })} />
                <Entrada obligatorio titulo="Volumen de agua" numerica valor={form.agua} cambiar={agua => cambiar({ agua })} />
                <Eleccion obligatorio titulo="Unidad" opciones={[['m³','m³'],['L','L']]} valor={form.unidad} cambiar={unidad => cambiar({ unidad })} />
                <Entrada obligatorio titulo="Nitrógeno nítrico (mg/L)" numerica valor={form.nitrico} cambiar={nitrico => cambiar({ nitrico })} />
                <Entrada obligatorio titulo="P₂O₅ soluble (mg/L)" numerica valor={form.fosforo} cambiar={fosforo => cambiar({ fosforo })} />
            </View>}
        </>}
        {indice !== null && <PProductoFertilizacion datos={datos} total={total} productos={productos} indice={indice}
            cerrar={() => editar(null)} aceptar={item => {
                const lista = [...productos];
                lista[indice] = item;
                cambiar({ productos: lista });
                editar(null);
            }} />}
        {!!error && <Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
        <Pressable disabled={guardando} style={f.guardar} onPress={guardar}>
            <Text style={f.textoGuardar}>{guardando ? 'Guardando…' : desdeRiego ? 'Confirmar fertilización' : 'Guardar'}</Text>
        </Pressable>
        <Pressable disabled={guardando} style={f.cancelar} onPress={() => navigation.goBack()}>
            <Text style={f.textoCancelar}>Cancelar</Text>
        </Pressable>
    </ScrollView>;
}
