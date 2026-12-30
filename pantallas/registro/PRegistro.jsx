import { Obligatorio, LeyendaObligatorios } from '../../src/components/Obligatorio';
import { validarDNI } from '../../src/utils/documento';
import { base } from '../../src/styles/base';
import { formularios } from '../../src/styles/formularios';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useState } from 'react';
import Toast from 'react-native-toast-message';
import { useRegistro } from '../../src/utils/RegistroContext';

export default function PRegistro({ navigation, datos }) {

    const consulta = datos !== undefined;
    const [ropo, setRopo] = useState(datos?.ropo ?? '');
    const [txtNombre, setTxtNombre] = useState(datos?.nombre ?? '');
    const [txtApellidos, setTxtApellidos] = useState(datos?.apellidos ?? '');
    const [txtDNI, setTxtDNI] = useState(datos?.dni ?? '');
    const [txtCorreo, setTxtCorreo] = useState(datos?.correo ?? '');
    const [txtTelefono, setTxtTelf] = useState(datos?.telefono ?? '');

    const [errores, setErrores] = useState({});

    const { actualizarRegistro } = useRegistro();


    const validarTelefono = (telefono) => {
        const telefonoLimpio = telefono.replace(/\s/g, '');

        return /^[6789]\d{8}$/.test(telefonoLimpio);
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

        if (!txtNombre.trim()) {
            agregarError('nombre', 'Se debe informar el nombre');
        }

        if (!txtApellidos.trim()) {
            agregarError('apellidos', 'Se deben informar los apellidos');
        }

        if (!txtDNI.trim()) {
            agregarError('dni', 'Se debe informar el DNI, NIE o NIF');
        } else if (!validarDNI(txtDNI)) {
            agregarError('dni', 'El documento introducido no es válido');
        }

        if (!txtCorreo.trim()) {
            agregarError('correo', 'Se debe informar el correo electrónico');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(txtCorreo.trim())) {
            agregarError('correo', 'El correo electrónico no es válido');
        }

        if (txtTelefono.trim() && !validarTelefono(txtTelefono)) {
            agregarError('telefono', 'El teléfono introducido no es válido');
        }

        setErrores(nuevosErrores);

        if (mensajeError) {
            mostrarError(mensajeError);
            return;
        }

        actualizarRegistro({
            ropo: ropo.trim(),
            nombre: txtNombre,
            apellidos: txtApellidos,
            dni: txtDNI,
            correo: txtCorreo,
            telefono: txtTelefono
        })

        navigation.navigate('Registro explotaciones')
    };

    const limpiarError = (campo) => {
        setErrores(prev => ({
            ...prev,
            [campo]: false
        }));
    };


    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    return (
        <ScrollView style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            {!consulta && <LeyendaObligatorios />}
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nombre{!consulta && <Obligatorio />}</Text>
                    </View>

                    <TextInput
                        editable={!consulta}
                        placeholder='Introduce el nombre'
                        style={[styles.textInput, errores.nombre && styles.inputError]}
                        value={txtNombre}
                        onChangeText={(text) => {
                            setTxtNombre(text);
                            limpiarError('nombre')
                        }} />
                </View>


                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Apellidos{!consulta && <Obligatorio />}</Text>
                    </View>

                    <TextInput
                        editable={!consulta}
                        placeholder='Introduce los apellidos'
                        style={[styles.textInput, errores.apellidos && styles.inputError]}
                        value={txtApellidos}
                        onChangeText={(text) => {
                            setTxtApellidos(text);
                            limpiarError('apellidos')
                        }} />
                </View>


                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>DNI / NIE / NIF{!consulta && <Obligatorio />}</Text>
                    </View>
                    <TextInput
                        editable={!consulta}
                        placeholder='Introduce el DNI, NIE o NIF'
                        style={[styles.textInput, errores.dni && styles.inputError]}
                        value={txtDNI}
                        maxLength={9}
                        autoCapitalize='characters'
                        onChangeText={(text) => {
                            setTxtDNI(text.toUpperCase());
                            limpiarError('dni')
                        }} />
                </View>


                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Correo electrónico{!consulta && <Obligatorio />}</Text>
                    </View>

                    <TextInput
                        editable={!consulta}
                        placeholder='Introduce el correo'
                        style={[styles.textInput, errores.correo && styles.inputError]}
                        value={txtCorreo}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        onChangeText={(text) => {
                            setTxtCorreo(text);
                            limpiarError('correo')
                        }} />
                </View>


                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Teléfono</Text>
                    </View>

                    <TextInput
                        editable={!consulta}
                        placeholder='Introduce el telefono'
                        style={[styles.textInput, errores.telefono && styles.inputError]}
                        value={txtTelefono}
                        keyboardType='phone-pad'
                        maxLength={9}
                        onChangeText={(text) => {
                            setTxtTelf(text);
                            limpiarError('telefono')
                        }} />
                </View>

                <View style={styles.objeto}>
                    <Text style={styles.texto}>Código ROPO</Text>
                    <TextInput editable={!consulta} style={styles.textInput} value={ropo}
                        placeholder="Introduce el código ROPO" autoCapitalize="characters"
                        maxLength={50} onChangeText={setRopo} />
                </View>
            </View>

            {!consulta && (
                <>
                    <TouchableOpacity
                        onPress={guardar}
                        style={styles.buttonGuardar}>
                        <Text style={styles.textGuardar}>Siguiente</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.buttonCancelar}>
                        <Text style={styles.textCancelar}>Cancelar</Text>
                    </TouchableOpacity>
                </>
            )}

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