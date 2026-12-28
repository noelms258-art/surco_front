import { base } from '../../src/styles/base';
import { listas } from '../../src/styles/listas';
import { paleta } from '../../src/styles/paleta';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { getCamposByUser } from '../../src/services/usuariosServices';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MaterialIcons } from '@expo/vector-icons';

export default function PCampos({ navigation }) {

  const [campos, setCampos] = useState([]);

  useFocusEffect(useCallback(() => {
    let activo = true;
    getCamposByUser().then(data => {
      if (activo) setCampos(Array.isArray(data) ? data : []);
    }).catch(error => console.log('Error al consultar los campos', error));
    return () => { activo = false; };
  }, []));

  return (
    <ScrollView style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>{
        campos.map((campo, index) => (
          <TouchableOpacity
            key={index}
            style={styles.button}
            onPress={() => navigation.navigate("Campo", {
              nomCampo: campo.nomCampo, codCampo: campo.codCampo, tienePlan: campo.tienePlan, mesCierre: campo.mesCierre
            })}>
            <View style={styles.textContainer}>
              <Text style={styles.textButton}>{campo.nomCampo}</Text>

              <Text style={styles.description} numberOfLines={2} >
                {campo.nomFruta} - {campo.tamaño} - {campo.numArboles} arboles
              </Text>
            </View>

            <View style={styles.arrow}>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={paleta.gris}
              />
            </View>
          </TouchableOpacity>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: base.pantalla,
  content: base.contenido,

  button: listas.botonMenu,
  textContainer: base.flexible,
  textButton: listas.textoMenu,
  arrow: listas.flecha,
  description: listas.descripcion,
})