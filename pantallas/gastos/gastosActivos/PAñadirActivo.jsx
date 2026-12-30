import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { esPositivo, fechaMovimiento } from '../../../src/utils/movimientos';
import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getActivos } from '../../../src/services/activosService';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';


export default function PAñadirActivo({ navigation, route }) {

    const activoEditar = route.params?.activo;

    const [tipActivo, setTipActivo] = useState([]);
    const [selTipActivo, setSelActivo] = useState('');

    const [txtNomActivo, setTxtNomActivo] = useState(activoEditar?.nomActivo ?? '');
    const [codRoma, setCodRoma] = useState(activoEditar?.codRoma ?? '');
    const [txtImporte, setTxtImporte] = useState(activoEditar?.txtImp ?? '');
    const [txtVidaUtil, setTxtVidaUtil] = useState(activoEditar?.txtVidaUtil ?? '');

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [date, setDate] = useState(
        activoEditar?.fechaActivo ? new Date(activoEditar.fechaActivo) : null
    );
    const [openTipActivo, setOpenTipActivo] = useState(false);

    const obtenerTipoActivo = async () => {
        try {
            const data = await getActivos();
            setTipActivo(Array.isArray(data) ? data : [])
        } catch (error) {
            console.log('Error en la llamada tipo de activos:', error)
        }
    }

    const guardarActivo = () => {
        if (!date) return mostrarError('Selecciona una fecha');
        if (!esPositivo(txtImporte)) return mostrarError('Revisa el importe');
        if (!txtNomActivo.trim() || !/^[1-9][0-9]*$/.test(txtVidaUtil)) return mostrarError('Revisa el nombre y la vida en años');

        if (!selTipActivo?.codTipActivo) {
            mostrarError('Debe seleccionar un activo');
            return;
        }

        const activo = {
            codTipActivo: selTipActivo?.codTipActivo,
            nomActivo: txtNomActivo,
            codRoma: codRoma.trim() || null,
            txtImp: txtImporte,
            txtVidaUtil: txtVidaUtil,
            fechaActivo: fechaMovimiento(date),
        };

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, activo)
        } else {
            route.params?.onAdd?.(activo);
        }
        navigation.goBack()
    }

    const cancelarActivo = () => {

        setSelActivo('');
        setTxtNomActivo('');
        setCodRoma('');
        setTxtImporte('');
        setTxtVidaUtil('');
        setDate(null);
        navigation.goBack()
    };

    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    const onChangeFecha = (event, selectedDate) => {
        setShowDatePicker(false);

        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const formateFecha = (fecha) => {
        if (!fecha) return '';
        const d = new Date(fecha);
        return d.toLocaleDateString('es-ES');
    };

    useEffect(() => {
        obtenerTipoActivo();
    }, []);

    useEffect(() => {
        if (activoEditar && tipActivo.length > 0) {
            const tipoEncontrado = tipActivo.find(
                activo =>
                    String(activo.codTipActivo) ===
                    String(activoEditar.codTipActivo)
            );

            if (tipoEncontrado) {
                setSelActivo(tipoEncontrado);
            }
        }
    }, [activoEditar, tipActivo]);

    return (
        <ScrollView
            {...cerrarSelectoresFuera(openTipActivo && setOpenTipActivo)} style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled">
            <LeyendaObligatorios />
            <View style={styles.card}>
                <View style={[styles.objeto, { zIndex: 3000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Tipo activo<Obligatorio /></Text>
                    </View>

                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openTipActivo}
                            setOpen={setOpenTipActivo}

                            value={
                                selTipActivo?.codTipActivo != null
                                    ? String(selTipActivo.codTipActivo) : null
                            }

                            items={tipActivo.map((activo) => ({
                                label: activo.nomActivo,
                                value: String(activo.codTipActivo),
                            }))}

                            setValue={(callback) => {
                                const valorActual =
                                    selTipActivo?.codTipActivo != null
                                        ? String(selTipActivo.codTipActivo) : null;

                                const codTipActivo = callback(valorActual);

                                if (!codTipActivo) {
                                    setSelActivo(null);
                                    return;
                                }

                                const activoEncontrado = tipActivo.find(
                                    activo =>
                                        String(activo.codTipActivo) === String(codTipActivo)
                                );

                                setSelActivo(activoEncontrado ?? null);
                            }}

                            placeholder="Seleccione un tipo de activo"

                            searchPlaceholder="Buscar tipo de activo..."
                            {...selectorProps(setOpenTipActivo)}/>
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nombre activo<Obligatorio /></Text>
                    </View>
                    <TextInput
                        placeholder='Indroduce el nombre del activo'
                        style={styles.textInput}
                        value={txtNomActivo}
                        onChangeText={setTxtNomActivo} />
                </View>

                <View style={styles.objeto}>
                    <Text style={styles.texto}>Código ROMA</Text>
                    <TextInput
                        accessibilityLabel="Código ROMA"
                        placeholder="Introduce el código ROMA"
                        style={styles.textInput}
                        autoCorrect={false}
                        autoCapitalize="none"
                        value={codRoma}
                        onChangeText={setCodRoma} />
                </View>

                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Precio compra activo<Obligatorio /></Text>
                        </View>
                        <TextInput
                            placeholder='0,00€'
                            style={styles.textInput}
                            value={txtImporte}
                            keyboardType="decimal-pad"
                            onChangeText={setTxtImporte} />
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Años vida útil<Obligatorio /></Text>
                        </View>
                        <TextInput
                            placeholder='0'
                            style={styles.textInput}
                            value={txtVidaUtil}
                            keyboardType="decimal-pad"
                            onChangeText={setTxtVidaUtil} />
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

            <TouchableOpacity
                onPress={guardarActivo}
                style={styles.buttonGuardar}>
                <Text style={styles.textGuardar}>Guardar activo</Text>
            </TouchableOpacity>

            <TouchableOpacity
            onPress={cancelarActivo}
                style={styles.buttonCancelar}>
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
    objeto: formularios.campo,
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