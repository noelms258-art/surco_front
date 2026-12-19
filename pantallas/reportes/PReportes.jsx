import { base } from '../../src/styles/base';
import { listas } from '../../src/styles/listas';
import { paleta } from '../../src/styles/paleta';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function PReportes({ navigation }) {

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >

      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed
        ]}
        onPress={() => navigation.navigate("Reportes ecónomicos")}
      >

        <View style={[styles.iconContainer, styles.iconReportes]}>
          <MaterialIcons
            name="bar-chart"
            size={25}
            color="#C99A11"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>
            Reportes ecónomicos
          </Text>
        </View>

        <View style={styles.arrow}>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={paleta.gris}
          />
        </View>

      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed
        ]}
        onPress={() => navigation.navigate("Cuaderno de campo")}
      >

        <View style={[styles.iconContainer, styles.iconReportes]}>
          <MaterialIcons
            name="bar-chart"
            size={25}
            color="#C99A11"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.textButton}>
            Cuaderno de campo
          </Text>
        </View>

        <View style={styles.arrow}>
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={paleta.gris}
          />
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

  iconReportes: listas.iconReportes,

  textContainer: base.flexible,

  textButton: listas.textoMenu,

  arrow: listas.flecha,

});