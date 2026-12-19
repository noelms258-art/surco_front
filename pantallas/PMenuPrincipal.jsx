import { base } from '../src/styles/base';
import { listas } from '../src/styles/listas';
import { paleta } from '../src/styles/paleta';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Entypo, FontAwesome5, MaterialIcons } from '@expo/vector-icons';

export default function PMenuPrincipal({ navigation }) {

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>

      <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={() => navigation.navigate("Gastos")}>

        <View style={[styles.iconContainer, styles.iconGastos]}>
          <MaterialIcons
            name="euro-symbol"
            size={23}
            color={paleta.primario} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>Ingresos y gastos </Text>
          <Text style={styles.description} numberOfLines={2}>
            Ventas, compras, gastos operativos, gastos...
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
        onPress={() => navigation.navigate("Campos")}>
        <View style={[styles.iconContainer, styles.iconCampos]}>
          <FontAwesome5
            name="tractor"
            size={21}
            color="#AB7F4B" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>Explotaciones</Text>

          <Text style={styles.description} numberOfLines={2} >
            Cumplimiento de abonado, tratamientos, tareas y plan de abonado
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
        onPress={() => navigation.navigate("Reportes")}>

        <View style={[styles.iconContainer, styles.iconReportes]}>
          <MaterialIcons
            name="bar-chart"
            size={25}
            color="#C99A11" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>Reportes </Text>

          <Text style={styles.description} numberOfLines={2}>
            Cuaderno de campo y reportes económicos y productivos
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
        onPress={() => navigation.navigate("Datos")}>

        <View style={[styles.iconContainer, styles.iconDatos]}>
          <Entypo
            name="folder"
            size={21}
            color={paleta.lavanda} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>Datos</Text>

          <Text style={styles.description} numberOfLines={2}>
            Modificación de datos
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