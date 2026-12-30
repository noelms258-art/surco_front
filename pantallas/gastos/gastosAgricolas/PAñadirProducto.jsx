import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { esPositivo, fechaMovimiento } from '../../../src/utils/movimientos';
import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { StyleSheet, View, Text, Pressable, Modal, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { getProductos, getProductosClases } from '../../../src/services/productosService';
import Toast from 'react-native-toast-message';
import DateTimePicker from '@react-native-community/datetimepicker';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';


export default function PAñadirProducto({ navigation, route }) {

    const gastoEditar = route.params?.gasto;

    const [visible, setVisible] = useState(false);
    const [visibleProd, setVisibleProd] = useState(false);
    const [selClase, setSelClase] = useState(gastoEditar?.clasProd ?? '');
    const [valorClase, setValorClase] = useState([]);
    const [valorProd, setValorProd] = useState([]);
    const [selProd, setSelProd] = useState(null);
    const [txtUnidades, setTextUnidades] = useState(String(gastoEditar?.txtUnd ?? ''));
    const [txtImporte, setTxtImporte] = useState(String(gastoEditar?.txtImp ?? ''));
    const [date, setDate] = useState(
        gastoEditar?.fechaGast ? new Date(gastoEditar.fechaGast) : null
    );
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [openClase, setOpenClase] = useState(false);
    const [openProd, setOpenProd] = useState(false);

    const obtenerClases = async () => {
        try {
            const data = await getProductosClases();
            setValorClase(Array.isArray(data) ? data : [])
        } catch (error) {
            console.log('Error en la llamada campos:', error)
        }
    }

    const guardarGasto = () => {
        if (!date) return mostrarError('Selecciona una fecha');
        if (!esPositivo(txtImporte)) return mostrarError('Revisa el importe');
        if (!esPositivo(txtUnidades)) return mostrarError('Revisa las unidades');

        if (!selProd?.codProd) {
            mostrarError('Debe seleccionar un producto');
            return;
        }

        if (!txtUnidades) {
            mostrarError('Debe indicar las unidades');
            return;
        }

        if (!txtImporte) {
            mostrarError('Debe indicar el importe por unidad');
            return;
        }

        const gasto = {
            clasProd: selClase,
            nomProd: selProd?.nomProd,
            codProd: selProd.codProd,
            txtUnd: txtUnidades,
            txtImp: txtImporte,
            fechaGast: fechaMovimiento(date),
        }

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, gasto)
        } else {
            route.params?.onAdd?.(gasto);
        }

        navigation.goBack()
    }

    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    const formateFecha = (fecha) => {
        if (!fecha) return '';
        const d = new Date(fecha);
        return d.toLocaleDateString('es-ES');
    };

    const onChangeFecha = (event, selectedDate) => {
        setShowDatePicker(false);

        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const unidades = parseFloat(
        String(txtUnidades).replace(',', '.')
    ) || 0;

    const importe = parseFloat(
        String(txtImporte).replace(',', '.')
    ) || 0;

    const total = unidades * importe;

    const cancelarProducto = () => {

        setSelClase('');
        setSelProd(null);
        setValorProd([]);

        setTextUnidades('');
        setTxtImporte('');
        navigation.goBack()

    };

    useEffect(() => {
        obtenerClases();
    }, []);

    useEffect(() => {
        let activo = true;
        setSelProd(null);
        setValorProd([]);
        if (selClase) {
            getProductos(selClase).then(datos => {
                if (!activo) return;
                const lista = Array.isArray(datos) ? datos : [];
                setValorProd(lista);
                if (gastoEditar?.clasProd === selClase) {
                    setSelProd(lista.find(p => String(p.codProd) === String(gastoEditar.codProd)) ?? null);
                }
            }).catch(() => {
                if (activo) mostrarError('No se pudieron cargar los productos');
            });
        }
        return () => { activo = false; };
    }, [selClase, gastoEditar]);

    return (
        <ScrollView
            {...cerrarSelectoresFuera(
                openClase && setOpenClase,
                openProd && setOpenProd,
            )} style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled">
            <LeyendaObligatorios />
            <View style={styles.card}>
                <View style={[styles.objeto, { zIndex: 3000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Clase de producto<Obligatorio /></Text>
                        <Pressable style={styles.infoIcon}
                            onPress={() =>
                                setVisible(true)}>
                            <Text style={styles.infoText}>i</Text>
                        </Pressable>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openClase}
                            setOpen={setOpenClase}

                            value={selClase || null}

                            items={valorClase.map((prod) => ({
                                label: String(prod.clasProd),
                                value: String(prod.clasProd),
                            }))}

                            setValue={setSelClase}

                            placeholder="Seleccione una clase"

                            {...selectorProps(setOpenClase)} />
                    </View>

                    <Modal
                        transparent
                        animationType='fade'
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

                                <Text style={styles.textoInfo}>Se debe seleccionar una opción del listado en caso de no visualizar
                                    una que corresponda, se podrá intoducir una nueva opción intoduciendo el nombre y pulsando
                                    'Añadir clase de producto'
                                </Text>
                            </View>
                        </View>
                    </Modal>
                </View>

                <View style={[styles.objeto, { zIndex: 2000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Producto<Obligatorio /></Text>
                        <Pressable style={styles.infoIcon}
                            onPress={() =>
                                setVisibleProd(true)}>
                            <Text style={styles.infoText}>i</Text>
                        </Pressable>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openProd}
                            setOpen={setOpenProd}

                            value={
                                selProd?.codProd != null
                                    ? String(selProd.codProd)
                                    : null
                            }

                            items={valorProd.map((prod) => ({
                                label: String(prod.nomProd),
                                value: String(prod.codProd),
                            }))}

                            setValue={(callback) => {

                                const valorActual =
                                    selProd?.codProd != null
                                        ? String(selProd.codProd) : null;

                                const codProd = callback(valorActual);

                                if (!codProd) {
                                    setSelProd(null);
                                    return;
                                }

                                const productoEncontrado = valorProd.find(
                                    prod => String(prod.codProd) === String(codProd)
                                );

                                setSelProd(productoEncontrado ?? null);
                            }}

                            disabled={!selClase}
                            placeholder="Seleccione un producto"

                            {...selectorProps(setOpenProd)}/>
                    </View>

                    <Modal
                        transparent
                        animationType='fade'
                        visible={visibleProd}
                        onRequestClose={() => setVisibleProd(false)}>
                        <View style={styles.modalInfo}>
                            <View style={styles.modalContent}>

                                <View style={styles.modalCabecera}>
                                    <Text>Información:</Text>
                                    <Pressable onPress={() => setVisibleProd(false)}>
                                        <Text style={styles.cerrar}>X</Text>
                                    </Pressable>
                                </View>

                                <Text style={styles.textoInfo}>Se debe seleccionar una opción del listado en caso de no visualizar
                                    una que corresponda, se podrá intoducir una nueva opción intoduciendo el nombre y pulsando
                                    'Añadir clase de producto'
                                </Text>
                            </View>
                        </View>
                    </Modal>
                </View>

                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Unidades<Obligatorio /></Text>
                        </View>
                        <TextInput
                            placeholder='0'
                            style={styles.textInput}
                            value={txtUnidades}
                            keyboardType="decimal-pad"
                            onChangeText={setTextUnidades} />
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Importe<Obligatorio /></Text>
                        </View>
                        <TextInput
                            placeholder='€ / ud'
                            style={styles.textInput}
                            value={txtImporte}
                            keyboardType="decimal-pad"
                            onChangeText={setTxtImporte} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Fecha<Obligatorio /></Text>
                    </View>
                    <TouchableOpacity
                        style={styles.textInput}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <Text style={date ? styles.fechaTexto : styles.fechaPlaceholder}>
                            {date ? formateFecha(date) : 'Selecciona una fecha'}
                        </Text>
                    </TouchableOpacity>

                    {showDatePicker && (
                        <DateTimePicker
                            value={date || new Date()}
                            mode="date"
                            display="default"
                            onChange={onChangeFecha}
                        />
                    )}
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>
                    {
                        total.toLocaleString(
                            'es-ES',
                            {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            }
                        )
                    }€

                </Text>

            </View>

            <TouchableOpacity
                style={styles.buttonGuardar}
                onPress={guardarGasto}>
                <Text style={styles.textGuardar}>Guardar producto</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.buttonCancelar}
                onPress={cancelarProducto}>
                <Text style={styles.textCancelar}>Cancelar</Text>
            </TouchableOpacity>

            <Toast />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: base.pantallaConMargen,
    content: base.contenido,
    pickerContainer: base.anchoCompleto,
    texto: formularios.etiqueta,
    objeto: base.flexible,
    fila: base.filaCentrada,
    infoIcon: formularios.iconoAyuda,
    modalInfo: formularios.fondoModal,
    modalContent: formularios.modalAyuda,
    modalCabecera: base.cabeceraFila,
    textoInfo: formularios.textoInfo,
    cerrar: formularios.cerrarAyuda,
    textInput: formularios.entrada,
    buttonGuardar: formularios.guardar,
    buttonCancelar: formularios.cancelar,
    textGuardar: formularios.textoGuardar,
    textCancelar: formularios.textoCancelar,
    card: formularios.tarjetaFormulario,
    dobleFila: formularios.dobleFila,
    divider: formularios.separador,
    totalContainer: formularios.totalContainer,

    totalLabel: base.textoSecundario,

    totalValue: formularios.totalValue,
})