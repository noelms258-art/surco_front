import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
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
import { getProductosUser } from '../../../src/services/productosService';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';
import Toast from 'react-native-toast-message';
import { getTipoProblemas, getProblemas, getEficacias } from '../../../src/services/tratamientosService';

export default function PAñadiRiego({ navigation, route }) {
    const tratEditar = route.params?.trat;

    const formateFecha = (fecha) => {
        if (!fecha) return '';
        const d = new Date(fecha);
        return d.toLocaleDateString('es-ES');
    };

    const [visible, setVisible] = useState(false);
    const [selProd, setSelProd] = useState(null);
    const [valorProd, setValorProd] = useState([]);
    const [txCant, setTxtCant] = useState(tratEditar?.cantTrat ?? '');
    const [date, setDate] = useState(
        tratEditar?.fechaTrat ? new Date(tratEditar.fechaTrat) : null
    );
    const [showDatePicker, setShowDatePicker] = useState(false);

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

    const obtenerProductos = async () => {
        try {
            const data = await getProductosUser();
            setValorProd(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log('Error en la llamada productos:', error);
        }
    };

    const guardarTratamiento = () => {
        if (!selProd) {
            mostrarError('Debes seleccionar un producto');
            return;
        }

        const activo = activos.find(item => String(item.codActivo) === selActivo);
        const trat = {
            codActivo: activo?.codActivo ?? tratEditar?.codActivo ?? null,
            nomActivo: activo?.nomActivo ?? tratEditar?.nomActivo ?? null,
            codProd: selProd.codProd,
            nomProd: selProd.nomProd,
            codGasto: selProd.codGasto,
            codEficacia: selEficacia,
            cantTrat: txCant,
            fechaTrat: date ? date.toISOString() : null,
            codTipoProblema: selTipoProblema == null ? null : Number(selTipoProblema),
            codProblema: problemaDesactivado || selProblema == null
                ? null : Number(selProblema),
        };
        console.log(trat)

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, trat);
        } else {
            route.params?.onAdd?.(trat);
        }

        navigation.goBack();
    };

    const onChangeFecha = (event, selectedDate) => {
        setShowDatePicker(false);

        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    useEffect(() => {
        obtenerProductos();
        obtenerTiposProblemas();
    }, []);

    useEffect(() => {
        if (tratEditar && valorProd.length > 0) {
            const producto = valorProd.find(
                (prod) => prod.codProd === tratEditar.codProd
            );

            if (producto) {
                setSelProd(producto);
            }
        }
    }, [tratEditar, valorProd]);

    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    return (
        <ScrollView
            {...cerrarSelectoresFuera(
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

            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Clase de producto</Text>
                        <Pressable style={styles.infoIcon} onPress={() => setVisible(true)}>
                            <Text style={styles.infoText}>i</Text>
                        </Pressable>
                    </View>

                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openProd}
                            setOpen={setOpenProd}
                            onOpen={() => {
                                setOpenActivo(false);
                                setOpenEficacia(false);
                                setOpenTipoProblema(false);
                                setOpenProblema(false);
                            }}

                            value={
                                selProd?.codProd != null
                                    ? String(selProd.codProd)
                                    : null
                            }

                            items={valorProd.map((trat) => ({
                                label: String(trat.nomProd),
                                value: String(trat.codProd),
                            }))}

                            setValue={(callback) => {
                                const valorActual =
                                    selProd?.codProd != null
                                        ? String(selProd.codProd)
                                        : null;
                                const codProd = callback(valorActual);
                                if (!codProd) {
                                    setSelProd(null);
                                    return;
                                }
                                const trataFind = valorProd.find(
                                    trat =>
                                        String(trat.codProd) === String(codProd)
                                );

                                setSelProd(trataFind ?? null);
                            }}
                            placeholder="Seleccione un producto"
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
                                    Se debe seleccionar una opción del listado. En caso de no visualizar
                                    una que corresponda, se podrá introducir una nueva opción más adelante.
                                </Text>
                            </View>
                        </View>
                    </Modal>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Tipo de problema</Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openTipoProblema}
                            setOpen={setOpenTipoProblema}
                            onOpen={() => {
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
                        <Text style={styles.texto}>Problema</Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openProblema}
                            setOpen={setOpenProblema}
                            onOpen={() => {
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
                            searchable={true}
                            searchPlaceholder="Buscar problema..."
                            {...selectorProps(setOpenProblema)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Eficacia del tratamiento</Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openEficacia}
                            setOpen={setOpenEficacia}
                            onOpen={() => {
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
                            searchable={true}
                            searchPlaceholder="Buscar eficacia..."
                            {...selectorProps(setOpenEficacia)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Activo</Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openActivo}
                            setOpen={setOpenActivo}
                            onOpen={() => {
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
                            searchable={true}
                            searchPlaceholder="Buscar activo..."
                            {...selectorProps(setOpenActivo)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Unidades</Text>
                    </View>
                    <View style={styles.inputContainer}>
                        <TextInput
                            placeholder="Cantidad utilizada"
                            style={styles.inputCantidad}
                            value={txCant}
                            onChangeText={setTxtCant}
                            keyboardType="numeric" />
                        <Text style={styles.unidad}>ml</Text>
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Fecha</Text>
                    </View>

                    {Platform.OS === 'web' ? (
                        <input
                            type="date"
                            value={date ? new Date(date).toISOString().split('T')[0] : ''}
                            onChange={(e) => {
                                if (e.target.value) setDate(new Date(e.target.value));
                            }} />
                    ) : (
                        <>
                            <TouchableOpacity style={styles.textInput} onPress={() => setShowDatePicker(true)}>
                                <Text style={date ? styles.fechaTexto : styles.fechaPlaceholder}>
                                    {date ? formateFecha(date) : 'Selecciona una fecha'}
                                </Text>
                            </TouchableOpacity>

                            {showDatePicker && (
                                <DateTimePicker
                                    value={date || new Date()}
                                    mode="date"
                                    display="default"
                                    onChange={onChangeFecha} />
                            )}
                        </>
                    )}
                </View>
            </View>

            <TouchableOpacity style={styles.buttonGuardar} onPress={guardarTratamiento}>
                <Text style={styles.textGuardar}>Guardar tratamiento</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.buttonCancelar} onPress={() => navigation.goBack()}>
                <Text style={styles.textCancelar}>Cancelar</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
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