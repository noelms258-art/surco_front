import { base } from '../../../src/styles/base';
import { reportes } from '../../../src/styles/reportes';
import { View, Text, StyleSheet, Pressable, TouchableOpacity, ScrollView } from 'react-native';
import { Entypo, FontAwesome5, MaterialIcons } from '@expo/vector-icons';

export default function PCuadernoCampo({ navigation }) {

  return (
    <ScrollView style={styles.container}
      contentContainerStyle={styles.contenido}
      showsVerticalScrollIndicator={false}>
      <View style={styles.cards}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>ANOTACIONES</Text>
          <Text style={styles.cardValue}>{}</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>PARCELAS</Text>
          <Text style={styles.cardValue}>{}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: base.pantalla,
  contenido: reportes.contenido,
  cards: reportes.cards,
  card: reportes.card,
  cardTitle: reportes.cardTitle,
  cardValue: reportes.cardValue,
})