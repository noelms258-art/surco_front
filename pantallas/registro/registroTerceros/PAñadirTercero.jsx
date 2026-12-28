import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';

export default function PAñadirTercero({ navigation, route }) {

    const terceroEditar = route.params?.tercero;

    const [txtNomTercero, setTxtNomTercero] = useState(terceroEditar?.nomTercero ?? '');
    const [txtApellTercero, setTxtApellTercero] = useState(terceroEditar?.apellTercero ?? '');
    const [txtCorreoTercero, setTxtCorreoTercero] = useState(terceroEditar?.correoTercero ?? '');
    const [txtSalario, setTxtSalario] = useState(terceroEditar?.salario ?? '');
    const [txtHoras, setTxtHoras] = useState(terceroEditar?.horario ?? '');
    const [txtDNI, setTxtDNI] = useState(terceroEditar?.dniTercero ?? '');

    const [errores, setErrores] = useState({});

    const limpiarError = campo => setErrores(prev => ({ ...prev, [campo]: false }));

    const validarDNI = (dni) => {
        const dniLimpio = dni.trim().toUpperCase();

        if (!/^\d{8}[A-Z]$/.test(dniLimpio)) {
            return false;
        }

        const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
        const numero = parseInt(dniLimpio.substring(0, 8), 10);
        const letra = dniLimpio.charAt(8);

        return letras[numero % 23] === letra;
    };

    const guardar = () => {

        const nuevosErrores = {};
        let mensajeError = '';

        const agregarError = (campo, mensaje) => {
            nuevosErrores[campo] = true;

            if (!mensajeError) {
                mensajeError = mensaje;
            }
        };

        if (!txtNomTercero) {
            agregarError('nomTercero', 'El nombre es obligatorio')
        }

        if (!txtCorreoTercero) {
            agregarError('correoTercero', 'El correo electronico es obligatorio')
        }

        if (!txtSalario) {
            agregarError('salario', 'El salario es obligatorio')
        }

        if (!txtHoras) {
            agregarError('horario', 'Las horas mensuales son obligatorias')
        }

        if (!txtDNI.trim()) {
            agregarError('dni', 'Se debe informar el DNI');
        } else if (!validarDNI(txtDNI)) {
            agregarError('dni', 'El DNI introducido no es válido');
        }

        setErrores(nuevosErrores);

        if (mensajeError) {
            mostrarError(mensajeError);
            return;
        }

        const tercero = {
            nomTercero: txtNomTercero,
            apellTercero: txtApellTercero,
            correoTercero: txtCorreoTercero,
            salario: txtSalario,
            horario: txtHoras,
            dniTercero: txtDNI
        };

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, tercero)
        } else {
            route.params?.onAdd?.(tercero);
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

    const cancelar = () => {
        setTxtNomTercero('');
        setTxtApellTercero('');
        setTxtCorreoTercero('');
        setTxtSalario('');
        setTxtHoras('');
        setTxtDNI('');

        navigation.goBack();
    }


    return (
        <ScrollView style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nombre</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce el nombre'
                        style={[styles.textInput, errores.nomTercero && styles.inputError]}
                        value={txtNomTercero}
                        onChangeText={(text) => {
                            setTxtNomTercero(text);
                            limpiarError('nomTercero')
                        }} />
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Apellidos</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce los apellidos'
                        style={[styles.textInput, errores.apellTercero && styles.inputError]}
                        value={txtApellTercero}
                        onChangeText={(text) => {
                            setTxtApellTercero(text);
                            limpiarError('apellTercero')
                        }} />
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Correo electrónico</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce el correo'
                        style={[styles.textInput, errores.correoTercero && styles.inputError]}
                        value={txtCorreoTercero}
                        onChangeText={(text) => {
                            setTxtCorreoTercero(text);
                            limpiarError('correoTercero')
                        }} />
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Salario bruto anual</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce el salario'
                        style={[styles.textInput, errores.salario && styles.inputError]}
                        keyboardType="decimal-pad"
                        value={txtSalario}
                        onChangeText={(text) => {
                            setTxtSalario(text);
                            limpiarError('salario')
                        }} />
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Horas mensuales</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce el horario'
                        style={[styles.textInput, errores.horario && styles.inputError]}
                        keyboardType="decimal-pad"
                        value={txtHoras}
                        onChangeText={(text) => {
                            setTxtHoras(text);
                            limpiarError('horario')
                        }} />
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>DNI</Text>
                    </View>
                    <TextInput
                        placeholder='Introduce el DNI'
                        style={[styles.textInput, errores.dni && styles.inputError]}
                        value={txtDNI}
                        maxLength={9}
                        autoCapitalize='characters'
                        onChangeText={(text) => {
                            setTxtDNI(text.toUpperCase());
                            limpiarError('dni')
                        }} />
                </View>
            </View>

            <TouchableOpacity
                onPress={guardar}
                style={styles.buttonGuardar}>
                <Text style={styles.textGuardar}>Siguiente</Text>
            </TouchableOpacity>

            <TouchableOpacity
            onPress={cancelar}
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

    textoInfo: formularios.textoInfo,
    cerrar: formularios.cerrarAyuda,
    picker: formularios.picker,
    textInput: formularios.entrada,
    card: formularios.tarjetaFormulario,
    dobleFila: formularios.dobleFila,
    divider: formularios.separador,
    buttonGuardar: formularios.guardar,
    buttonCancelar: formularios.cancelar,
    textGuardar: formularios.textoGuardar,
    textCancelar: formularios.textoCancelar,
    inputError: formularios.error,
})