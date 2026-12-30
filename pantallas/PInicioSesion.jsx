import { Obligatorio, LeyendaObligatorios } from '../src/components/Obligatorio';
import { base } from '../src/styles/base';
import { formularios } from '../src/styles/formularios';
import { paleta } from '../src/styles/paleta';
import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { getAuth } from '../src/services/authService';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

export default function PInicioSesion({ navigation }) {

  const [textUsu, setTextUsu] = useState('');
  const [textCon, setTextCon] = useState('');

  const [mostrarPassword, setMostrarPassword] = useState(false);

  const acceder = async () => {
    try {
      await getAuth(textUsu, textCon);
      navigation.reset({ index: 0, routes: [{ name: "Menu Principal" }] });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Usuario o contraseña incorrectos',
        visibilityTime: 2000,
      });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <LeyendaObligatorios />
      <Text style={styles.text}>Usuario<Obligatorio /></Text>
      <TextInput
        placeholder='Introduce tu usuario'
        placeholderTextColor={paleta.textoMedio}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.textInput}
        value={textUsu}
        onChangeText={setTextUsu} />

      <Text style={styles.text}>Contraseña<Obligatorio /></Text>
      <View style={styles.passwordContainer}>
        <TextInput
          placeholder='Introduce tu contraseña'
          style={[styles.textInput, styles.passwordInput]}
          placeholderTextColor={paleta.textoMedio}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={!mostrarPassword}
          value={textCon}
          onChangeText={setTextCon} />
        <TouchableOpacity
          style={styles.eyeButton}
          onPress={() => setMostrarPassword(!mostrarPassword)}>
          <Ionicons
            name={mostrarPassword ? 'eye-off-outline' : 'eye-outline'}
            size={24}
            color="#666" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={acceder}
      >
        <Text style={styles.textButton}>Acceder</Text>
      </TouchableOpacity>


      <View style={styles.opcionesContainer}>
        <TouchableOpacity
          style={styles.opcion}
          onPress={() => navigation.navigate('Recuperar Contraseña')}>
          <Text style={styles.textOpcion}>¿Ha olvidado tu contraseña?</Text>
        </TouchableOpacity>

        <View style={styles.separador} />

        <TouchableOpacity
          style={styles.opcion}
          onPress={() => navigation.navigate('Registro usuario')}>
          <Text style={styles.textOpcion}>Crear cuenta</Text>
        </TouchableOpacity>
      </View>


      <Toast />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: base.pantallaConMargen,
  content: base.contenido,
  text: formularios.etiqueta,
  passwordInput: { paddingRight: 48 },
  textInput: {
    color: paleta.texto,
    backgroundColor: paleta.blanco,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: paleta.bordeEntrada,
    alignItems: 'center'
  },
  button: {
    width: '70%',
    backgroundColor: '#C19A6B',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 20
  },
  textButton: {
    color: paleta.blanco,
    fontWeight: 'blod'
  },
  passwordContainer: formularios.passwordContainer,
  eyeButton: formularios.eyeButton,

  opcionesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
    paddingHorizontal: 10,
  },
  opcion: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  textOpcion: {
    fontSize: 14,
    color: paleta.negro,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  separador: {
    width: 2,
    height: 42,
    backgroundColor: '#35633E',
    marginHorizontal: 12,
  },

})