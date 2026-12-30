import { Obligatorio, LeyendaObligatorios } from '../../src/components/Obligatorio';
import { Alert } from 'react-native';
import { crearCuenta } from '../../src/services/registroService';
import { base } from '../../src/styles/base';
import { formularios } from '../../src/styles/formularios';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useState, useRef } from 'react';
import Toast from 'react-native-toast-message';
import { useRegistro } from '../../src/utils/RegistroContext';
import { Ionicons } from '@expo/vector-icons';

export default function PRegistroContra({ navigation, route }) {

    const { datosRegistro, limpiarRegistro } = useRegistro();

    const [txtContra, setTxtContra] = useState('');
    const [txtContraConfirm, setTxtContraConfirm] = useState('');

    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [mostrarConfirm, setMostrarConfirm] = useState(false);

    const [errores, setErrores] = useState({});

    const bloqueado = useRef(false);
    const [enviando, setEnviando] = useState(false);

    const guardar = async () => {
        const nuevosErrores = {};
        let mensajeError = '';

        const agregarError = (campo, mensaje) => {
            nuevosErrores[campo] = true;

            if (!mensajeError) {
                mensajeError = mensaje;
            }
        };

        if(txtContra.length < 8 ){
            agregarError('pass', 'La contraseña debe tener al menos 8 caracteres');
        }
        else if(!/[a-z]/.test(txtContra) || !/[A-Z]/.test(txtContra)){
            agregarError('pass', 'La contraseña debe contener una mayúscula y una minúscula');
        }
        else if(!/\d/.test(txtContra)){
            agregarError('pass', 'La contraseña debe contener al menos un número')
        }
        else if(txtContra !== txtContraConfirm){
            agregarError('pass', 'Las contraseñas no coinciden')
        }

        setErrores(nuevosErrores);

        if (mensajeError) {
            Toast.show({ type: 'error', text1: mensajeError });
            return;
        }

        if (bloqueado.current) return;
        bloqueado.current = true;
        setEnviando(true);
        try {
            await crearCuenta({ ...datosRegistro, contra: txtContra });
            limpiarRegistro();
            navigation.reset({ index: 0, routes: [{ name: 'SURCO' }] });
            Alert.alert('Cuenta creada', 'Ya puedes iniciar sesión con tu correo y contraseña.');
        } catch (error) {
            bloqueado.current = false;
            setEnviando(false);
            Alert.alert('Registro pendiente', error.message);
        }
    };

    return (
        <ScrollView style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            <LeyendaObligatorios />
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Contraseña<Obligatorio /></Text>
                    </View>
                    <View style={styles.passwordContainer}>
                        <TextInput
                            placeholder='Introduce tu contraseña'
                            style={styles.textInput}
                            secureTextEntry={!mostrarPassword}
                            value={txtContra}
                            onChangeText={setTxtContra} />
                        <TouchableOpacity
                            style={styles.eyeButton}
                            onPress={() => setMostrarPassword(!mostrarPassword)}>
                            <Ionicons
                                name={mostrarPassword ? 'eye-off-outline' : 'eye-outline'}
                                size={24}
                                color="#666" />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Confirmar contraseña<Obligatorio /></Text>
                    </View>
                    <View style={styles.passwordContainer}>
                        <TextInput
                            placeholder='Confirma tu contraseña'
                            style={styles.textInput}
                            secureTextEntry={!mostrarConfirm}
                            value={txtContraConfirm}
                            onChangeText={setTxtContraConfirm} />
                        <TouchableOpacity
                            style={styles.eyeButton}
                            onPress={() => setMostrarConfirm(!mostrarConfirm)}>
                            <Ionicons
                                name={mostrarConfirm ? 'eye-off-outline' : 'eye-outline'}
                                size={24}
                                color="#666" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.requisitosContainer}>
                    <Text style={styles.requisitosTitulo}>
                        La contraseña debe contener:
                    </Text>

                    <Text style={styles.requisito}>• Al menos 8 caracteres</Text>
                    <Text style={styles.requisito}>• Una letra mayúscula y una minúscula</Text>
                    <Text style={styles.requisito}>• Un número</Text>
                </View>
            </View>

            <TouchableOpacity
                disabled={enviando} onPress={guardar}
                style={styles.buttonGuardar}>
                <Text style={styles.textGuardar}>{enviando ? 'Creando cuenta…' : 'Crear cuenta'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
                disabled={enviando} onPress={() => navigation.goBack()} style={styles.buttonCancelar}>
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
    passwordContainer: formularios.passwordContainer,
    eyeButton: formularios.eyeButton,
    requisitosContainer: {
        marginTop: 6,
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    requisitosTitulo: {
        fontSize: 11,
        color: '#7A827A',
        marginBottom: 5,
    },
    requisito: {
        fontSize: 11,
        color: '#7A827A',
        lineHeight: 17,
    },
})