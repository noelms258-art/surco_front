import { base } from '../../src/styles/base';
import { formularios } from '../../src/styles/formularios';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { useRegistro } from '../../src/utils/RegistroContext';
import { Ionicons } from '@expo/vector-icons';

export default function PRegistroContra({ navigation, route }) {

    const { datosRegistro, actualizarRegistro } = useRegistro();

    const [txtContra, setTxtContra] = useState('');
    const [txtContraConfirm, setTxtContraConfirm] = useState('');

    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [mostrarConfirm, setMostrarConfirm] = useState(false);

    const [errores, setErrores] = useState({});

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

        actualizarRegistro({
            contra: txtContra
        });

        navigation.navigate('Protege tu cuenta')
    };

    return (
        <ScrollView style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Contraseña</Text>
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
                        <Text style={styles.texto}>Confirmar contraseña</Text>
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
                onPress={guardar}
                style={styles.buttonGuardar}>
                <Text style={styles.textGuardar}>Siguiente</Text>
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