import { base } from '../../src/styles/base';
import { listas } from '../../src/styles/listas';
import { paleta } from '../../src/styles/paleta';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { getCampo } from '../../src/services/usuariosServices';
import { getCumplimientoResumen } from '../../src/services/cumplimientoService';

export default function PCampo({ navigation, route }) {
  const [campo, setCampo] = useState(null);
  const frutas = campo?.frutas ?? [];
  const cultivo = [...new Set(frutas.map(f => f.nomFruta).filter(Boolean))].join(', ');
  const arboles = frutas.reduce((total, f) => total + Number(f.numArboles ?? 0), 0);
  const regimen = campo?.alquilado == null ? '-' : campo.alquilado ? 'Alquilado' : 'En propiedad';

  const [pctAnual, setPctAnual] = useState(0);
  const [pctMensual, setPctMensual] = useState(0);

  const [parcial, setParcial] = useState(false);
  useFocusEffect(useCallback(() => {
    let activo = true;
    getCampo(route.params?.codCampo).then(data => {
      if (activo) setCampo(data);
    }).catch(error => {
      if (activo) setCampo(null);
      console.log('Error al consultar el campo', error);
    });
    getCumplimientoResumen(route.params?.codCampo).then(data => {
      if (!activo) return;
      setPctAnual(data.pct_anual ?? 0);
      setPctMensual(data.pct_mensual ?? 0);
      setParcial(Boolean(data.sinConversion?.length));
    }).catch(error => console.log('Error al consultar el cumplimiento', error));
    return () => { activo = false; };
  }, [route.params?.codCampo]));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <TouchableOpacity style={styles.boton}
        onPress={() => navigation.navigate('Cumplimiento abonado', {
          codCampo: route.params?.codCampo, nomCampo: route.params?.nomCampo, pctAnual: pctAnual, pctMensual: pctMensual, tienePlan: route.params?.tienePlan,
          mesCierre: route.params?.mesCierre
        })}>
        <View style={styles.izquierda}>
          <Text style={styles.textCumplimiento}>Cumplimiento{"\n"}abonado{parcial ? ' (parcial)' : ''}</Text>
        </View>
        <View style={styles.separador} />
        <View style={styles.derecha}>
          <View style={styles.fila}>
            <Text style={styles.texto}>Mes</Text>
            <Text style={styles.valor}>{pctMensual}%</Text>
          </View>
          <View style={styles.fila}>
            <Text style={styles.texto}>Año</Text>
            <Text style={styles.valor}>{pctAnual}%</Text>
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('Tratamientos', {
          codCampo: route.params?.codCampo, nomCampo: route.params?.nomCampo, tienePlan: route.params?.tienePlan,
          mesCierre: route.params?.mesCierre
        })}
        style={styles.card}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="bottle-tonic-outline" size={25} color={paleta.ocre} />
        </View>
        <Text style={styles.textCard}>Tratamientos</Text>
        <View style={styles.arrow}>
          <Ionicons name="chevron-forward" size={17} color={paleta.gris} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('Tareas', {
          codCampo: route.params?.codCampo, nomCampo: route.params?.nomCampo, tienePlan: route.params?.tienePlan, mesCierre: route.params?.mesCierre
        })}
        style={styles.card}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="chart-timeline-variant" size={25} color={paleta.ocre} />
        </View>
        <Text style={styles.textCard}>Tareas</Text>
        <View style={styles.arrow}>
          <Ionicons name="chevron-forward" size={17} color={paleta.gris} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('Plan abonado', {
          codCampo: route.params?.codCampo, nomCampo: route.params?.nomCampo, tienePlan: route.params?.tienePlan, mesCierre: route.params?.mesCierre
        })}
        style={styles.card}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="table-large" size={25} color={paleta.ocre} />
        </View>
        <Text style={styles.textCard}>Plan de abonado</Text>
        <View style={styles.arrow}>
          <Ionicons name="chevron-forward" size={17} color={paleta.gris} />
        </View>
      </TouchableOpacity>

      <View style={styles.infoCard}>
  <View style={styles.infoFila}>
    <Text style={styles.infoLabel}>Cultivo</Text>
    <Text style={styles.infoValor}>{cultivo || '-'}</Text>
  </View>

  <View style={styles.infoFila}>
    <Text style={styles.infoLabel}>Superficie</Text>
    <Text style={styles.infoValor}>{campo?.superficie ?? '-'}</Text>
  </View>

  <View style={styles.infoFila}>
    <Text style={styles.infoLabel}>Árboles</Text>
    <Text style={styles.infoValor}>{campo ? arboles : '-'}</Text>
  </View>

  <View style={styles.infoFila}>
    <Text style={styles.infoLabel}>Referencia catastral</Text>
    <Text style={styles.infoValor}>{campo?.referenciaCatastral ?? '-'}</Text>
  </View>

  <View style={styles.infoFila}>
    <Text style={styles.infoLabel}>Recinto SIGPAC</Text>
    <Text style={styles.infoValor}>{campo?.sigpac ?? '-'}</Text>
  </View>

  <View style={[styles.infoFila, styles.infoFilaFinal]}>
    <Text style={styles.infoLabel}>Régimen</Text>
    <Text style={styles.infoValor}>{regimen}</Text>
  </View>
</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: base.pantalla,
  content: base.contenido,
  izquierda: base.flexible,
  derecha: listas.derecha,
  boton: {
    width: '92%',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: paleta.superficie,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    marginBottom: 11,
    borderWidth: 1,
    borderColor: paleta.borde,
    elevation: 2,
    shadowColor: paleta.negro,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  separador: listas.separador,
  fila: listas.fila,
  texto: base.textoSecundario,
  valor: listas.valor,
  textCumplimiento: base.textoDestacado,
  card: listas.tarjetaCampo,
  textCard: listas.textoTarjetaCampo,
  iconContainer: listas.iconoCampo,
  arrow: listas.flechaCampo,
  infoCard: {
  width: '92%',
  alignSelf: 'center',
  backgroundColor: '#FBFAF5',
  borderRadius: 17,
  borderWidth: 1,
  borderColor: paleta.separador,
  paddingHorizontal: 15,
  paddingVertical: 10,
  marginTop: 3,
},

infoFila: {
  minHeight: 37,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderBottomWidth: 1,
  borderBottomColor: '#EEE8DC',
},

infoFilaFinal: base.ultimaFila,

infoLabel: {
  fontSize: 13,
  color: paleta.texto,
},

infoValor: {
  flex: 1,
  fontSize: 13,
  color: paleta.texto,
  textAlign: 'right',
  marginLeft: 15,
},
})
