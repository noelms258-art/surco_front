import { base } from '../../../src/styles/base';
import { listas } from '../../../src/styles/listas';
import { paleta } from '../../../src/styles/paleta';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { MaterialCommunityIcons, FontAwesome5, MaterialIcons } from '@expo/vector-icons';

export default function PTratamientos({ navigation, route }) {

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>

      <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => navigation.navigate("Fitosanitarios", route.params)}>

        <View style={[styles.iconContainer, styles.iconCampos]}>
          <MaterialCommunityIcons
            name="spray"
            size={23}
            color="#AB7F4B" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>Fitosanitarios</Text>
          <Text style={styles.description} numberOfLines={2}>
          </Text>
        </View>

        <View style={styles.arrow}>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={paleta.gris} />
        </View>
      </Pressable>

      <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => navigation.navigate("Fertilizaciones", route.params)}>
        <View style={[styles.iconContainer, styles.iconCampos]}>
          <MaterialCommunityIcons
            name="sprout-outline"
            size={21}
            color="#AB7F4B" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>Fertilizantes / Abonados</Text>

          <Text style={styles.description} numberOfLines={2}>
          </Text>
        </View>

        <View style={styles.arrow}>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={paleta.gris} />
        </View>
      </Pressable>

      <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => navigation.navigate("Riego", { ...route.params, primeraEntrada: true })}>

        <View style={[styles.iconContainer, styles.iconCampos]}>
          <MaterialCommunityIcons
            name="water-outline"
            size={25}
            color="#AB7F4B" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>Riego</Text>

          <Text style={styles.description} numberOfLines={2}>
          </Text>
        </View>

        <View style={styles.arrow}>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={paleta.gris} />
        </View>
      </Pressable>
    </ScrollView>
  );
}


const styles = StyleSheet.create({

  container: base.pantalla,
  content: base.contenido,
  button: listas.botonMenu,
  buttonPressed: listas.pulsado,
  iconContainer: listas.iconoMenu,
  iconGastos: listas.iconGastos,
  iconCampos: listas.iconCampos,
  iconReportes: listas.iconReportes,
  iconDatos: listas.iconoDatos,
  textContainer: base.flexible,
  textButton: listas.textoAccion,
  description: listas.descripcion,
  arrow: listas.flecha,
  buttonDisabled: listas.buttonDisabled,
  textDisabled: listas.textDisabled,
  accountCard: listas.accountCard,
  accountHeader: base.filaCentrada,
  userIcon: listas.userIcon,
  accountInfo: base.flexible,
  accountName: base.textoDestacado,
  accountDescription: listas.accountDescription,
  divider: listas.separadorCuenta,
  exerciseText: listas.exerciseText,

});
