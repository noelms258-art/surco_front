import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { esPositivo, fechaMovimiento } from '../../../src/utils/movimientos';
import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView, TextInput } from 'react-native';
import { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { getGastosClase, getTipGastos } from '../../../src/services/gastosService';
import { getCamposByUser } from '../../../src/services/usuariosServices';
import DateTimePicker from '@react-native-community/datetimepicker';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';

export default function PAñadirGastoOperativo({ navigation, route }) {

    const gastoEditar = route.params?.gasto;

    const [tipGastos, setTipGastos] = useState([]);
    const [selClasGasto, setSelClasGasto] = useState(gastoEditar?.clasGasto ?? '');

    const [listaGastos, setListaGastos] = useState([]);
    const [selGasto, setSelGasto] = useState(null);

    const [txtUnidades, setTextUnidades] = useState(String(gastoEditar?.txtUnd ?? ''));
    const [txtImporte, setTxtImporte] = useState(String(gastoEditar?.txtImp ?? ''));

    const [campos, setCampos] = useState([]);
    const [selCampo, setSelCampo] = useState(null);

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [date, setDate] = useState(
        gastoEditar?.fechaGast ? new Date(gastoEditar.fechaGast) : null
    );

    const [openClasGasto, setOpenClasGasto] = useState(false);
    const [openGasto, setOpenGasto] = useState(false);
    const [openCampo, setOpenCampo] = useState(false);

    const obtenerGastosOperativos = async () => {
        try {
            const data = await getTipGastos('OPERATIVOS');
            setTipGastos(Array.isArray(data) ? data : [])
        } catch (error) {
            console.log('Error en la llamada para obtener los gastos operativos:', error)
        }
    }

    const obtenerCampos = async () => {
        try {
            const data = await getCamposByUser();
            setCampos(Array.isArray(data) ? data : [])
        } catch (error) {
            console.log('Error en la llamada campos:', error)
        }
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

    const guardarGasto = () => {
        if (!date) return mostrarError('Selecciona una fecha');
        if (!esPositivo(txtImporte)) return mostrarError('Revisa el importe');
        if (!esPositivo(txtUnidades)) return mostrarError('Revisa las unidades');
        console.log('1 - ENTRO EN guardarGasto');

        if (!selGasto?.codTipGasto) {
            console.log('2 - FALLA selGasto', selGasto);
            mostrarError('Debe seleccionar un gasto');
            return;
        }

        if (!txtUnidades) {
            console.log('3 - FALLA unidades', txtUnidades);
            mostrarError('Debe indicar las unidades');
            return;
        }

        if (!txtImporte) {
            console.log('4 - FALLA importe', txtImporte);
            mostrarError('Debe indicar el importe por unidad');
            return;
        }

        console.log('5 - VALIDACIONES OK');

        const gasto = {
            clasGasto: selClasGasto,
            nomGasto: selGasto?.nomGasto,
            codTipGasto: selGasto.codTipGasto,
            txtUnd: txtUnidades,
            txtImp: txtImporte,
            codCampo: selCampo?.codCampo,
            nomCampo: selCampo?.nomCampo,
            fechaGast: fechaMovimiento(date),
        };

        console.log('6 - GASTO:', gasto);
        console.log('7 - PARAMS:', route.params);

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, gasto)
        } else {
            route.params?.onAdd?.(gasto);
        }

        navigation.goBack()
    }

    const cancelarGasto = () => {

        setSelClasGasto('');
        setSelGasto(null);
        setTextUnidades('');
        setTxtImporte('');
        setSelCampo(null);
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

    const unidades = parseFloat(
        String(txtUnidades).replace(',', '.')
    ) || 0;

    const importe = parseFloat(
        String(txtImporte).replace(',', '.')
    ) || 0;

    const total = unidades * importe;

    useEffect(() => {
        obtenerGastosOperativos();
    }, []);

    useEffect(() => {
        let activo = true;
        setSelGasto(null);
        setListaGastos([]);
        if (selClasGasto) {
            getGastosClase(selClasGasto).then(datos => {
                if (!activo) return;
                const lista = Array.isArray(datos) ? datos : [];
                setListaGastos(lista);
                if (gastoEditar?.clasGasto === selClasGasto) {
                    setSelGasto(lista.find(g => String(g.codTipGasto) === String(gastoEditar.codTipGasto)) ?? null);
                }
            }).catch(() => {
                if (activo) mostrarError('No se pudieron cargar los gastos');
            });
        }
        return () => { activo = false; };
    }, [selClasGasto, gastoEditar]);

    useEffect(() => {
        obtenerCampos();
    }, []);

    useEffect(() => {
        if (gastoEditar && campos.length > 0) {
            const campo = campos.find(
                (campo) => campo.codCampo === gastoEditar.codCampo
            );

            if (campo) {
                setSelCampo(campo);
            }
        }
    }, [gastoEditar, campos]);

    return (
        <ScrollView
            {...cerrarSelectoresFuera(
                openClasGasto && setOpenClasGasto,
                openGasto && setOpenGasto,
                openCampo && setOpenCampo,
            )}
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}>
            <LeyendaObligatorios />
            <View style={styles.card}>
                <View style={[styles.objeto, { zIndex: 3000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Clase de gasto<Obligatorio /></Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openClasGasto}
                            setOpen={setOpenClasGasto}

                            value={selClasGasto || null}

                            items={tipGastos.map((prod) => ({
                                label: prod.classGasto,
                                value: prod.classGasto,
                            }))}

                            setValue={setSelClasGasto}

                            placeholder="Seleccione una clase"
                            {...selectorProps(setOpenClasGasto)} />
                    </View>
                </View>

                <View style={[styles.objeto, { zIndex: 2000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Detalle<Obligatorio /></Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openGasto}
                            setOpen={setOpenGasto}

                            value={
                                selGasto?.codTipGasto != null
                                    ? String(selGasto.codTipGasto) : null
                            }

                            items={listaGastos.map((gasto) => ({
                                label: String(gasto.nomGasto),
                                value: String(gasto.codTipGasto),
                            }))}

                            setValue={(callback) => {

                                const valorActual =
                                    selGasto?.codTipGasto != null
                                        ? String(selGasto.codTipGasto) : null;

                                const codTipGasto = callback(valorActual);

                                if (!codTipGasto) {
                                    setSelGasto(null);
                                    return;
                                }

                                const gastoEncontrado = listaGastos.find(
                                    gasto => String(gasto.codTipGasto) === String(codTipGasto)
                                );

                                setSelGasto(gastoEncontrado ?? null);
                            }}

                            disabled={!selClasGasto}

                            placeholder="Seleccione un gasto"

                            {...selectorProps(setOpenGasto)} />
                    </View>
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
                        <Text style={styles.texto}>Campos</Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openCampo}
                            setOpen={setOpenCampo}

                            value={
                                selCampo?.codCampo != null
                                    ? String(selCampo.codCampo) : null
                            }

                            items={campos.map((campo) => ({
                                label: String(campo.nomCampo),
                                value: String(campo.codCampo),
                            }))}

                            setValue={(callback) => {

                                const valorActual =
                                    selCampo?.codCampo != null
                                        ? String(selCampo.codCampo) : null;

                                const codCampo = callback(valorActual);

                                if (!codCampo) {
                                    setSelCampo(null);
                                    return;
                                }

                                const campoEncontrado = campos.find(
                                    campo => String(campo.codCampo) === String(codCampo)
                                );

                                setSelCampo(campoEncontrado ?? null);
                            }}

                            placeholder="Seleccione un campo"
                            {...selectorProps(setOpenCampo)}/>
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
                                })
                        }€
                    </Text>
                </View>

            </View>

            <TouchableOpacity
                style={styles.buttonGuardar}
                onPress={guardarGasto}>
                <Text style={styles.textGuardar}>Guardar gasto</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.buttonCancelar}
                onPress={cancelarGasto}>
                <Text style={styles.textCancelar}>Cancelar</Text>
            </TouchableOpacity>
            <Toast />
        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: base.pantallaConMargen,
    content: base.contenido,
    card: formularios.tarjetaFormulario,
    objeto: formularios.campo,
    fila: base.filaCentrada,
    texto: formularios.etiquetaCampo,
    pickerContainer: base.anchoCompleto,
    dobleFila: formularios.dobleFila,
    textInput: formularios.entrada,
    divider: formularios.separador,
    totalContainer: formularios.totalContainer,

    totalLabel: base.textoSecundario,

    totalValue: formularios.totalValue,

    //BOTONES
    buttonGuardar: formularios.guardar,
    buttonCancelar: formularios.cancelar,
    textGuardar: formularios.textoGuardar,
    textCancelar: formularios.textoCancelar,
});