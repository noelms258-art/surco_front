import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { esPositivo, fechaMovimiento } from '../../../src/utils/movimientos';
import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView, TextInput } from 'react-native';
import { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { getTipIngresos } from '../../../src/services/ingresosService';
import { getCamposByUser } from '../../../src/services/usuariosServices';
import DateTimePicker from '@react-native-community/datetimepicker';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';

export default function PAñadirIngreso({ navigation, route }) {

    const ingresoEditar = route.params?.ingreso;

    const [tipIngreso, setTipIngreso] = useState([]);
    const [selTipIngreso, setSelTipIngreso] = useState(null);

    const [campos, setCampos] = useState([]);
    const [selCampo, setSelCampo] = useState(null);

    const [txtHoras, setTxtHoras] = useState(String(ingresoEditar?.txtHoras ?? ''));
    const [txtImpHoras, setTxtImpHoras] = useState(String(ingresoEditar?.txtImpHoras ?? ''));
    const [txtImporte, setTxtImporte] = useState(String(ingresoEditar?.txtImporte ?? ''));
    const [txtKgs, setTxtKgs] = useState(String(ingresoEditar?.txtKgs ?? ''));
    const [txtImpKgs, setImpKgs] = useState(String(ingresoEditar?.txtImpKgs ?? ''));

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [date, setDate] = useState(
        ingresoEditar?.fecIngreso ? new Date(ingresoEditar.fecIngreso) : null
    );

    const [openTipIngreso, setOpenTipIngreso] = useState(false);
    const [openCampo, setOpenCampo] = useState(false);

    const [openCultivo, setOpenCultivo] = useState(false);
    const [codCultivo, setCodCultivo] = useState(ingresoEditar?.codFruta ?? null);
    const cultivos = selCampo?.frutas ?? [];
    const cultivo = cultivos.length === 1 ? cultivos[0]
        : cultivos.find(c => String(c.codFruta) === String(codCultivo));
    const nombreCultivo = c => [c.nomFruta, c.variedad].filter(Boolean).join(' - ');

    const obtenerIngresos = async () => {
        try {
            const data = await getTipIngresos();
            setTipIngreso(Array.isArray(data) ? data : [])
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

    const activoPagoIngreso = () => {
        const formaIngreso = selTipIngreso?.fromIngreso;
        console.log(formaIngreso);
        if (formaIngreso?.includes("H")) {
            return (
                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Horas<Obligatorio /></Text>
                        </View>

                        <TextInput
                            placeholder='0'
                            style={styles.textInput}
                            value={txtHoras}
                            keyboardType="decimal-pad"
                            onChangeText={setTxtHoras}
                        />
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Precio/Hora<Obligatorio /></Text>
                        </View>

                        <TextInput
                            placeholder='0€'
                            style={styles.textInput}
                            value={txtImpHoras}
                            keyboardType="decimal-pad"
                            onChangeText={setTxtImpHoras}
                        />
                    </View>
                </View>
            );
        }

        if (formaIngreso?.includes("I")) {
            return (
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Importe<Obligatorio /></Text>
                    </View>

                    <TextInput
                        placeholder='€'
                        style={styles.textInput}
                        value={txtImporte}
                        keyboardType="decimal-pad"
                        onChangeText={setTxtImporte}
                    />
                </View>
            );
        }

        if (formaIngreso?.includes("K")) {
            return (
                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Kgs<Obligatorio /></Text>
                        </View>

                        <TextInput
                            placeholder='0'
                            style={styles.textInput}
                            value={txtKgs}
                            keyboardType="decimal-pad"
                            onChangeText={setTxtKgs}
                        />
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Precio/kgs<Obligatorio /></Text>
                        </View>

                        <TextInput
                            placeholder='0€'
                            style={styles.textInput}
                            value={txtImpKgs}
                            keyboardType="decimal-pad"
                            onChangeText={setImpKgs}
                        />
                    </View>
                </View>
            );
        }

        return (
            <View style={styles.objeto}>
                <View style={styles.fila}>
                    <Text style={styles.texto}>Importe<Obligatorio /></Text>
                </View>

                <TextInput
                    placeholder='€'
                    style={styles.textInput}
                    value={txtImporte}
                    keyboardType="decimal-pad"
                    onChangeText={setTxtImporte}
                />
            </View>
        );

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

    const guardarIngreso = () => {
        if (!date) return mostrarError('Selecciona una fecha');
        if (!selTipIngreso) return mostrarError('Selecciona un ingreso');
        if (campoHabilitado && !cultivo) return mostrarError('Selecciona campo y cultivo');
        const forma = selTipIngreso.fromIngreso ?? '';
        const valores = forma.includes('H') ? [txtHoras, txtImpHoras]
            : forma.includes('K') && !forma.includes('I') ? [txtKgs, txtImpKgs] : [txtImporte];
        if (!valores.every(esPositivo)) return mostrarError('Revisa las cantidades y el importe');
        console.log(selTipIngreso?.iva)
        const ingreso = {
            codTipIngreso: selTipIngreso?.codTipIngreso,
            nomIngreso: selTipIngreso?.nomIngreso,
            tipCobro: selTipIngreso?.fromIngreso,
            usoActivo: selTipIngreso?.usoActivo,
            campoEsp: selTipIngreso?.campoEsp,
            codCampo: campoHabilitado ? selCampo?.codCampo : null,
            codFruta: campoHabilitado ? cultivo.codFruta : null,
            nomCultivo: campoHabilitado ? nombreCultivo(cultivo) : null,
            nomCampo: campoHabilitado ? selCampo?.nomCampo : null,
            txtHoras: txtHoras,
            txtImpHoras: txtImpHoras,
            txtImporte: txtImporte,
            txtKgs: txtKgs,
            txtImpKgs: txtImpKgs,
            fecIngreso: fechaMovimiento(date),
            iva: selTipIngreso?.iva
        };

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, ingreso)
        } else {
            route.params?.onAdd?.(ingreso);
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

    const campoHabilitado = selTipIngreso?.fromIngreso?.includes("C") ?? false;

    useEffect(() => {
        obtenerIngresos();
    }, []);

    useEffect(() => {
        obtenerCampos();
    }, []);

    useEffect(() => {
        if (ingresoEditar && tipIngreso.length > 0) {
            const ingreso = tipIngreso.find(
                (ingreso) => ingreso.codTipIngreso === ingresoEditar.codTipIngreso
            );

            if (ingreso) {
                setSelTipIngreso(ingreso);
            }
        }
    }, [ingresoEditar, tipIngreso]);

    useEffect(() => {
        if (ingresoEditar && campos.length > 0) {
            const campo = campos.find(
                (campo) => campo.codCampo === ingresoEditar.codCampo
            );

            if (campo) {
                setSelCampo(campo);
            }
        }
    }, [ingresoEditar, campos]);

    return (
        <ScrollView
            {...cerrarSelectoresFuera(
                openTipIngreso && setOpenTipIngreso,
                openCampo && setOpenCampo,
                openCultivo && setOpenCultivo,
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
                        <Text style={styles.texto}>Detalle<Obligatorio /></Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openTipIngreso}
                            setOpen={setOpenTipIngreso}

                            value={
                                selTipIngreso?.codTipIngreso != null
                                    ? String(selTipIngreso.codTipIngreso) : null
                            }

                            items={tipIngreso.map((ingreso) => ({
                                label: String(ingreso.nomIngreso),
                                value: String(ingreso.codTipIngreso),
                            }))}

                            setValue={(callback) => {

                                const valorActual =
                                    selTipIngreso?.codTipIngreso != null
                                        ? String(selTipIngreso.codTipIngreso) : null;

                                const codTipIngreso = callback(valorActual);

                                if (!codTipIngreso) {
                                    setSelTipIngreso(null);
                                    return;
                                }

                                const ingresoFind = tipIngreso.find(
                                    ingreso => String(ingreso.codTipIngreso) === String(codTipIngreso)
                                );

                                if (!ingresoFind?.fromIngreso?.includes('C')) {
                                    setSelCampo(null);
                                    setCodCultivo(null);
                                }
                                setSelTipIngreso(ingresoFind ?? null);
                            }}

                            placeholder="Seleccione un ingreso"
                            {...selectorProps(setOpenTipIngreso)} />
                    </View>
                </View>

                <View style={[styles.objeto, { zIndex: 2000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Campos{campoHabilitado && <Obligatorio />}</Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openCampo}
                            setOpen={setOpenCampo}

                            value={
                                selCampo?.codCampo != null
                                    ? String(selCampo.codCampo)
                                    : null
                            }

                            items={campos.map((campo) => ({
                                label: String(campo.nomCampo),
                                value: String(campo.codCampo),
                            }))}

                            setValue={(callback) => {

                                const valorActual =
                                    selCampo?.codCampo != null
                                        ? String(selCampo.codCampo)
                                        : null;

                                const codCampo = callback(valorActual);
                                if (codCampo !== valorActual) setCodCultivo(null);

                                if (!codCampo) {
                                    setSelCampo(null);
                                    return;
                                }

                                const campoEncontrado = campos.find(
                                    campo =>
                                        String(campo.codCampo) === String(codCampo)
                                );

                                setSelCampo(campoEncontrado ?? null);
                            }}

                            disabled={!campoHabilitado}

                            placeholder="Seleccione un campo"

                            {...selectorProps(setOpenCampo)} />
                    </View>
                </View>

                {campoHabilitado && selCampo && (
                    <View style={[styles.objeto, { zIndex: 1000 }]}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Cultivo<Obligatorio /></Text>
                        </View>
                        <View style={styles.pickerContainer}>
                            <DropDownPicker
                                open={openCultivo}
                                setOpen={setOpenCultivo}
                                value={cultivo?.codFruta ?? null}
                                items={cultivos.map(c => ({ label: nombreCultivo(c), value: c.codFruta }))}
                                setValue={setCodCultivo}
                                disabled={cultivos.length < 2}
                                placeholder={cultivos.length ? 'Seleccione un cultivo' : 'Sin cultivos disponibles'}
                                {...selectorProps(setOpenCultivo)} />
                        </View>
                    </View>
                )}

                {activoPagoIngreso()}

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
                style={styles.buttonGuardar}
                onPress={guardarIngreso}>
                <Text style={styles.textGuardar}>Guardar ingreso</Text>
            </TouchableOpacity>

            <TouchableOpacity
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