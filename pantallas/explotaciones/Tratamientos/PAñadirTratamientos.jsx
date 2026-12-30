import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { paleta } from '../../../src/styles/paleta';
import {
    StyleSheet,
    View,
    Text,
    Pressable,
    Modal,
    Platform,
    TextInput,
    TouchableOpacity,
    ScrollView
} from 'react-native';
import { useState, useEffect } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getActivosCliente } from '../../../src/services/activosService';

import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';

import { getTipoProblemas, getProblemas, getEficacias, getJustificaciones, getOpcionesFito } from '../../../src/services/tratamientosService';

function fechaLocal(d) {
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}

function Fecha({ titulo, valor, cambiar }) {
    const [abierto, abrir] = useState(false);
    const fecha = new Date(valor + 'T12:00:00');
    return <View style={styles.objeto}>
        <Text style={styles.texto}>{titulo}<Obligatorio /></Text>
        {Platform.OS === 'web'
            ? <input type="date" value={valor} onChange={e => e.target.value && cambiar(e.target.value)} />
            : <TouchableOpacity style={styles.textInput} onPress={() => abrir(true)}>
                <Text style={styles.fechaTexto}>{fecha.toLocaleDateString('es-ES')}</Text>
            </TouchableOpacity>}
        {abierto && <DateTimePicker value={fecha} mode="date" onChange={(_, d) => {
            abrir(false);
            if (d) cambiar(fechaLocal(d));
        }} />}
    </View>;
}

export default function PAñadirTratamientos({ navigation, route }) {
    const tratEditar = route.params?.trat;

    const [inicio, setInicio] = useState(tratEditar?.fechaTrat ?? fechaLocal(new Date()));
    const [fin, setFin] = useState(tratEditar?.fechaFin ?? inicio);
    const [manual, setManual] = useState(tratEditar?.aplicacionManual ?? true);
    const [notas, setNotas] = useState(tratEditar?.observaciones ?? '');
    const [cultivos, setCultivos] = useState([]);
    const [areas, setAreas] = useState(tratEditar?.superficies ?? {});
    const [motivos, setMotivos] = useState([]);
    const [motivo, setMotivo] = useState(tratEditar?.codJustificacion ?? null);
    const [openMotivo, setOpenMotivo] = useState(false);
    const [errorCarga, setErrorCarga] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(true);

    const [visible, setVisible] = useState(false);
    const [selProd, setSelProd] = useState(null);
    const [valorProd, setValorProd] = useState([]);
    const [txCant, setTxtCant] = useState(tratEditar?.cantTrat ?? '');
    const [openProd, setOpenProd] = useState(false);

    const [openTipoProblema, setOpenTipoProblema] = useState(false);
    const [openProblema, setOpenProblema] = useState(false);
    const [selTipoProblema, setSelTipoProblema] = useState(
        tratEditar?.codTipoProblema != null ? String(tratEditar.codTipoProblema) : null
    );
    const [selProblema, setSelProblema] = useState(
        tratEditar?.codProblema != null ? String(tratEditar.codProblema) : null
    );
    const [tiposProblemas, setTiposProblemas] = useState([]);
    const [problemas, setProblemas] = useState([]);
    const [tipoProblemasCargado, setTipoProblemasCargado] = useState(null);
    const [cargandoProblemas, setCargandoProblemas] = useState(false);

    const [openActivo, setOpenActivo] = useState(false);
    const [selActivo, setSelActivo] = useState(
        tratEditar?.codActivo != null ? String(tratEditar.codActivo) : null
    );
    const [activos, setActivos] = useState([]);
    const [estadoActivos, setEstadoActivos] = useState('cargando');

    useEffect(() => {
        let vigente = true;
        const cargarActivos = async () => {
            try {
                const data = await getActivosCliente();
                if (!vigente) return;
                setActivos(Array.isArray(data) ? data : []);
                setEstadoActivos('listo');
            } catch (error) {
                if (vigente) setEstadoActivos('error');
            }
        };
        cargarActivos();
        return () => { vigente = false; };
    }, []);

    const [openEficacia, setOpenEficacia] = useState(false);
    const [selEficacia, setSelEficacia] = useState(tratEditar?.codEficacia ?? null);
    const [eficacias, setEficacias] = useState([]);
    const [cargandoEficacias, setCargandoEficacias] = useState(true);

    useEffect(() => {
        let vigente = true;
        const cargarEficacias = async () => {
            try {
                const data = await getEficacias();
                if (!vigente) return;
                const opciones = data.map(item => ({
                    label: item.nomEficacia ?? item.nom_eficacia ?? item.desEficacia,
                    value: item.codEficacia ?? item.cod_eficacia,
                })).filter(item => item.label && item.value != null);
                setEficacias(opciones);
                setSelEficacia(actual => opciones.find(
                    item => String(item.value) === String(actual)
                )?.value ?? actual);
            } catch (error) {
                if (vigente) console.log('Error al cargar las eficacias:', error);
            } finally {
                if (vigente) setCargandoEficacias(false);
            }
        };
        cargarEficacias();
        return () => { vigente = false; };
    }, []);

    const obtenerTiposProblemas = async () => {
        try {
            const data = await getTipoProblemas();
            setTiposProblemas(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log('Error en la llamada tipos de problemas:', error);
        }
    };

    useEffect(() => {
        let vigente = true;
        setProblemas([]);
        setTipoProblemasCargado(null);
        setOpenProblema(false);

        if (selTipoProblema == null) {
            setCargandoProblemas(false);
            return;
        }

        setCargandoProblemas(true);
        const obtenerProblemas = async () => {
            try {
                const data = await getProblemas(selTipoProblema);
                if (vigente) {
                    const listado = Array.isArray(data) ? data : [];
                    setProblemas(listado);
                    setTipoProblemasCargado(selTipoProblema);
                    setSelProblema(actual => listado.some(
                        problema => String(problema.codProblema) === actual
                    ) ? actual : null);
                }
            } catch (error) {
                if (vigente) {
                    console.log('Error en la llamada problemas:', error);
                }
            } finally {
                if (vigente) setCargandoProblemas(false);
            }
        };

        obtenerProblemas();
        return () => { vigente = false; };
    }, [selTipoProblema]);

    const cambiarTipoProblema = (item) => {
        if (item.value !== selTipoProblema) {
            setSelProblema(null);
            setProblemas([]);
            setTipoProblemasCargado(null);
            setOpenProblema(false);
        }
    };

    const problemaDesactivado = selTipoProblema == null
        || cargandoProblemas
        || tipoProblemasCargado !== selTipoProblema;

    useEffect(() => {
        let vigente = true;
        Promise.all([getOpcionesFito(route.params.codCampo), getJustificaciones()])
            .then(([opciones, justificaciones]) => {
                if (!vigente) return;
                setValorProd(opciones.compras);
                setCultivos(opciones.cultivos);
                setMotivos(justificaciones.map(j => ({ label: j.nomJustificacion, value: j.codJustificacion })));
                if (!opciones.compras.length) setErrorCarga('No hay compras de fitosanitarios disponibles.');
                else if (!opciones.cultivos.length) setErrorCarga('Este campo no tiene cultivos asociados.');
            })
            .catch(e => { if (vigente) setErrorCarga(e.message); })
            .finally(() => { if (vigente) setCargando(false); });
        return () => { vigente = false; };
    }, [route.params.codCampo]);

    // Trabajar en diezmilésimas evita errores al restar varias cantidades decimales.
    const pendientes = route.params?.pendientes ?? [];
    const saldo = compra => {
        const reservado = pendientes.reduce((total, t) => t.codGasto === compra.codGasto
            ? total + Math.round(Number(t.cantTrat) * 10000) : total, 0);
        return (Math.round(Number(compra.disponible) * 10000) - reservado) / 10000;
    };
    const disponibles = valorProd.filter(p => saldo(p) > 0);
    const mostrarSaldo = p => String(saldo(p)).replace('.', ',') + ' ' + (p.unidad ?? '');

    const guardarTratamiento = () => {
        if (!selProd) {
            setError('Debes seleccionar un producto');
            return;
        }

        const cantidad = txCant.trim().replace(',', '.');
        if (!/^\d+(\.\d{1,4})?$/.test(cantidad) || Number(cantidad) <= 0) return setError('Indica una cantidad positiva con hasta cuatro decimales');
        if (Number(cantidad) > saldo(selProd)) return setError('Disponible para esta compra: ' + mostrarSaldo(selProd));
        if (fin < inicio) return setError('Revisa la fecha de fin');
        if (problemaDesactivado || selProblema == null) return setError('Selecciona el problema');
        if (motivo == null) return setError('Selecciona la justificación');
        if (selEficacia == null) return setError('Selecciona la eficacia');
        const activo = manual ? null : activos.find(item => String(item.codActivo) === selActivo);
        if (!manual && !activo) return setError('Selecciona el equipo utilizado');
        const superficies = {};
        for (const c of cultivos) {
            const ha = areas[c.codFruta]?.trim().replace(',', '.');
            if (!ha) continue;
            if (!/^\d+(\.\d{1,2})?$/.test(ha) || Number(ha) <= 0) return setError('Indica hectáreas positivas con hasta dos decimales');
            superficies[c.codFruta] = ha;
        }
        if (!Object.keys(superficies).length) return setError('Indica la superficie de al menos un cultivo');
        const trat = {
            superficies, observaciones: notas, aplicacionManual: manual,
            fechaTrat: inicio, fechaFin: fin, cantTrat: cantidad, unidad: selProd.unidad,
            codJustificacion: motivo,
            codActivo: activo?.codActivo ?? null,
            nomActivo: activo?.nomActivo ?? null,
            codProd: selProd.codProd,
            nomProd: selProd.nomProd,
            codGasto: selProd.codGasto,
            codEficacia: selEficacia,
            codTipoProblema: selTipoProblema == null ? null : Number(selTipoProblema),
            codProblema: problemaDesactivado || selProblema == null
                ? null : Number(selProblema),
        };


        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, trat);
        } else {
            route.params?.onAdd?.(trat);
        }

        navigation.goBack();
    };

    useEffect(() => {
        obtenerTiposProblemas();
    }, []);

    useEffect(() => {
        if (tratEditar && valorProd.length > 0) {
            const producto = valorProd.find(
                (prod) => prod.codGasto === tratEditar.codGasto
            );

            if (producto) {
                setSelProd(producto);
            }
        }
    }, [tratEditar, valorProd]);



    return (
        <ScrollView
            {...cerrarSelectoresFuera(
                openMotivo && setOpenMotivo,
                openProd && setOpenProd,
                openTipoProblema && setOpenTipoProblema,
                openProblema && setOpenProblema,
                openEficacia && setOpenEficacia,
                openActivo && setOpenActivo,
            )}
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}>

            <LeyendaObligatorios />
            {errorCarga ? <Text style={styles.aviso}>{errorCarga}</Text> : null}
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Producto y compra<Obligatorio /></Text>
                        <Pressable style={styles.infoIcon} onPress={() => setVisible(true)}>
                            <Text style={styles.infoText}>i</Text>
                        </Pressable>
                    </View>

                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openProd}
                            setOpen={setOpenProd}
                            onOpen={() => {
                                setOpenMotivo(false);
                                setOpenActivo(false);
                                setOpenEficacia(false);
                                setOpenTipoProblema(false);
                                setOpenProblema(false);
                            }}

                            value={selProd ? String(selProd.codGasto) : null}
                            items={disponibles.map(p => ({
                                label: p.nomProd + ' · ' + mostrarSaldo(p) + ' · ' + p.fecha + ' · #' + p.codGasto,
                                value: String(p.codGasto),
                            }))}
                            loading={cargando}
                            searchPlaceholder="Buscar producto..."
                            setValue={callback => {
                                const id = callback(selProd ? String(selProd.codGasto) : null);
                                setSelProd(valorProd.find(p => String(p.codGasto) === id) ?? null);
                            }}
                            placeholder={!cargando && !disponibles.length ? 'Sin existencias disponibles' : 'Seleccione un producto'}
                            {...selectorProps(setOpenProd)} />
                    </View>

                    <Modal
                        transparent
                        animationType="fade"
                        visible={visible}
                        onRequestClose={() => setVisible(false)}>
                        <View style={styles.modalInfo}>
                            <View style={styles.modalContent}>
                                <View style={styles.modalCabecera}>
                                    <Text>Información:</Text>
                                    <Pressable onPress={() => setVisible(false)}>
                                        <Text style={styles.cerrar}>X</Text>
                                    </Pressable>
                                </View>
                                <Text style={styles.textoInfo}>
                                    Selecciona la compra utilizada. La fecha y el número identifican el gasto para calcular el coste.
                                </Text>
                            </View>
                        </View>
                    </Modal>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Tipo de problema<Obligatorio /></Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openTipoProblema}
                            setOpen={setOpenTipoProblema}
                            onOpen={() => {
                                setOpenMotivo(false);
                                setOpenActivo(false);
                                setOpenEficacia(false);
                                setOpenProd(false);
                                setOpenProblema(false);
                            }}
                            value={selTipoProblema}
                            setValue={setSelTipoProblema}
                            onSelectItem={cambiarTipoProblema}
                            items={tiposProblemas.map(tipo => ({
                                label: String(tipo.nomTipoProblema),
                                value: String(tipo.codTipoProblema),
                            }))}
                            placeholder="Seleccione un tipo de problema"
                            {...selectorProps(setOpenTipoProblema)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Problema<Obligatorio /></Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openProblema}
                            setOpen={setOpenProblema}
                            onOpen={() => {
                                setOpenMotivo(false);
                                setOpenActivo(false);
                                setOpenEficacia(false);
                                setOpenProd(false);
                                setOpenTipoProblema(false);
                            }}
                            value={selProblema}
                            setValue={setSelProblema}
                            items={problemas.map(problema => ({
                                label: String(problema.nomProblema),
                                value: String(problema.codProblema),
                            }))}
                            disabled={problemaDesactivado}
                            loading={cargandoProblemas}
                            placeholder={selTipoProblema == null
                                ? 'Seleccione primero un tipo de problema'
                                : cargandoProblemas
                                    ? 'Cargando problemas...'
                                    : 'Seleccione un problema'}
                            searchPlaceholder="Buscar problema..."
                            {...selectorProps(setOpenProblema)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Justificación<Obligatorio /></Text>
                    </View>
                    <DropDownPicker open={openMotivo} setOpen={setOpenMotivo}
                        value={motivo} setValue={setMotivo} items={motivos}
                        onOpen={() => {
                            setOpenProd(false); setOpenProblema(false); setOpenTipoProblema(false);
                            setOpenActivo(false); setOpenEficacia(false);
                        }}
                        searchPlaceholder="Buscar justificación..."
                        placeholder="Seleccione una justificación"
                        {...selectorProps(setOpenMotivo)} />
                </View>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Eficacia del tratamiento<Obligatorio /></Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openEficacia}
                            setOpen={setOpenEficacia}
                            onOpen={() => {
                                setOpenMotivo(false);
                                setOpenActivo(false);
                                setOpenProd(false);
                                setOpenTipoProblema(false);
                                setOpenProblema(false);
                            }}
                            value={selEficacia}
                            setValue={setSelEficacia}
                            items={eficacias}
                            loading={cargandoEficacias}
                            disabled={!eficacias.length}
                            placeholder={cargandoEficacias
                                ? 'Cargando eficacias...'
                                : eficacias.length ? 'Seleccione una eficacia' : 'Eficacias no disponibles'}
                            searchPlaceholder="Buscar eficacia..."
                            {...selectorProps(setOpenEficacia)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Aplicación<Obligatorio /></Text>
                    </View>
                    <View style={styles.fila}>
                        {[true, false].map(v => <Pressable key={String(v)}
                            accessibilityRole="radio" accessibilityState={{checked: manual === v}}
                            onPress={() => { setManual(v); setOpenActivo(false); }}
                            style={[styles.opcion, manual === v && {backgroundColor:paleta.accion}]}>
                            <Text style={styles.texto}>{v ? 'Manual' : 'Con equipo'}</Text>
                        </Pressable>)}
                    </View>
                </View>
                {!manual && <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Activo<Obligatorio /></Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openActivo}
                            setOpen={setOpenActivo}
                            onOpen={() => {
                                setOpenMotivo(false);
                                setOpenProd(false);
                                setOpenTipoProblema(false);
                                setOpenProblema(false);
                                setOpenEficacia(false);
                            }}
                            value={selActivo}
                            setValue={setSelActivo}
                            items={activos.map(activo => ({
                                label: activo.nomActivo,
                                value: String(activo.codActivo),
                            }))}
                            loading={estadoActivos === 'cargando'}
                            disabled={!activos.length}
                            placeholder={estadoActivos === 'cargando'
                                ? 'Cargando activos...'
                                : estadoActivos === 'error'
                                    ? 'No se pudieron cargar los activos'
                                    : activos.length ? 'Seleccione un activo' : 'No hay activos registrados'}
                            searchPlaceholder="Buscar activo..."
                            {...selectorProps(setOpenActivo)} />
                    </View>
                </View>}
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Cantidad utilizada<Obligatorio /></Text>
                        {selProd && <Text style={styles.unidad}>Disponible: {mostrarSaldo(selProd)}</Text>}
                    </View>
                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Cantidad utilizada"
                            style={styles.inputCantidad}
                            value={txCant}
                            onChangeText={setTxtCant}
                            keyboardType="numeric" />
                        <Text style={styles.unidad}>{selProd?.unidad ?? ''}</Text>
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Superficie tratada por cultivo (ha)<Obligatorio /></Text>
                    </View>
                    <Text style={styles.textoInfo}>Deja en blanco los cultivos sin tratar.</Text>
                    {cultivos.map(c => <View key={c.codFruta} style={styles.inputContainer}>
                        <Text style={{flex:2}}>{c.nombre}</Text>
                        <TextInput style={styles.inputCantidad} keyboardType="decimal-pad" placeholder="0,00"
                            accessibilityLabel={'Hectáreas de ' + c.nombre}
                            value={areas[c.codFruta] ?? ''}
                            onChangeText={v => setAreas(prev => ({...prev, [c.codFruta]: v}))} />
                        <Text style={styles.unidad}>ha</Text>
                    </View>)}
                </View>
                <Fecha titulo="Fecha de inicio" valor={inicio} cambiar={v => {
                    if (fin === inicio || fin < v) setFin(v);
                    setInicio(v);
                }} />
                <Fecha titulo="Fecha de fin" valor={fin} cambiar={setFin} />
                <Text style={styles.texto}>Observaciones</Text>
                <TextInput multiline style={styles.textInput} value={notas} onChangeText={setNotas} placeholder="Opcional" />
            </View>
            {error ? <Text style={styles.aviso}>{error}</Text> : null}
            <TouchableOpacity style={styles.buttonGuardar} onPress={guardarTratamiento}>
                <Text style={styles.textGuardar}>{tratEditar ? 'Actualizar en la lista' : 'Añadir a la lista'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buttonCancelar} onPress={() => navigation.goBack()}>
                <Text style={styles.textCancelar}>Cancelar</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    aviso: { color: '#932C20', marginVertical: 10 },
    opcion: {flex:1, alignItems:'center', padding:12, borderRadius:8, borderWidth:1, borderColor:paleta.bordeEntrada},
    container: base.pantallaConMargen,
    content: base.contenido,
    card: formularios.tarjetaFormulario,
    objeto: formularios.espacioInferior,
    fila: base.filaCentrada,
    texto: formularios.etiquetaCampo,
    pickerContainer: base.anchoCompleto,
    textInput: formularios.entrada,
    buttonGuardar: formularios.guardar,
    buttonCancelar: formularios.cancelar,
    textGuardar: formularios.textoGuardar,
    textCancelar: formularios.textoCancelar,
    inputContainer: formularios.inputContainer,
    inputCantidad: formularios.inputCantidad,
    unidad: formularios.unidad,
    fechaTexto: formularios.fechaTexto,
    fechaPlaceholder: formularios.fechaPlaceholder,
    infoIcon: formularios.iconoInfo,
    infoText: formularios.infoText,
    modalInfo: formularios.fondoModal,
    modalContent: formularios.modalInfo,
    modalCabecera: base.cabeceraFila,
    textoInfo: formularios.textoInfo,
    cerrar: formularios.cerrarInfo,
});
