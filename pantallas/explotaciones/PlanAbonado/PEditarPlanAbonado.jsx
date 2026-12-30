import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { cantidadProductoValida } from '../../../src/utils/planAbonado';
import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { planAbonado } from '../../../src/styles/planAbonado';
import React, { useState, useEffect } from 'react';
import {
  Alert,
  View,
  Text,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { getProductos } from '../../../src/services/productosService';
import { getPlanAbon } from '../../../src/services/planAbonadoService';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';
import { guardarPlanAbon } from '../../../src/services/planAbonadoService';

export default function PEditarPlanAbonado({ navigation, route }) {

  const [tabActiva, setTabActiva] = useState('productos');
  const [digProduct, setDigProduct] = useState(false);

  const [mesSeleccionado, setMesSeleccionado] = useState(null);
  const [selProd, setSelProd] = useState('');
  const [valorProd, setValorProd] = useState([]);
  const [cantidad, setCantidad] = useState('');
  const [mesAbierto, setMesAbierto] = useState(null);
  const [meses, setMeses] = useState([]);

  const [openProd, setOpenProd] = useState(false);

  const crearPlanInicial = (listaMeses) => {
    const base = {};

    listaMeses.forEach((mes) => {
      base[mes] = {
        productos: [],
        nutrientes: {
          nitrogeno: '',
          fosforo: '',
          potasio: '',
          calcio: '',
          hierro: '',
          zinc: '',
          manganeso: '',
          cobre: ''
        },
      };
    });

    return base;
  };

  const [plan, setPlan] = useState({});

  const obtenerProductos = async () => {
    try {
      const data = await getProductos('ABONO');
      setValorProd(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log('Error en la llamada productos:', error);
    }
  };

  const obtenerPlanAbonado = async () => {
    try {
      const data = await getPlanAbon(route.params?.codCampo);
      const mesesOrdenados = Object.keys(data);

      const planNormalizado = crearPlanInicial(mesesOrdenados);

      mesesOrdenados.forEach((mes) => {
        const mesData = data?.[mes];

        if (!mesData) return;

        planNormalizado[mes] = {
          productos: Array.isArray(mesData.productos) ? mesData.productos : [],
          nutrientes: Object.fromEntries(
            Object.keys(planNormalizado[mes].nutrientes).map((clave) => [
              clave, String(mesData.nutrientesManuales[clave] ?? ''),
            ])
          ),
        };
      });

      if (Object.values(data).some((mes) => mes.historico)) {
        Alert.alert('Plan anterior', 'Los objetivos antiguos se mantienen fijos. Borra el valor de un nutriente para calcularlo a partir de los productos.');
      }
      setPlan(planNormalizado);
      setMeses(mesesOrdenados);
    } catch (error) {
      Alert.alert('No se pudo cargar el plan', 'Comprueba la conexión y la versión del servidor.');
    }
  };

  const guardarPlan = async () => {
    try {
      const { avisos } = await guardarPlanAbon(route.params?.codCampo, route.params?.nomCampo, plan);
      if (avisos?.length) {
        Alert.alert('Plan guardado con avisos', avisos.join('\n'));
      } else Toast.show({
        type: 'success',
        text1: 'Plan guardado',
        text2: 'Se ha guardado correctamente',
        visibilityTime: 2000,
      });

    } catch (error) {
      console.log('No se podido insertar en plan de abonados:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo guardar el plan',
        visibilityTime: 3000,
      });
      return;
    }
    navigation.goBack()
  }

  useEffect(() => {
    obtenerProductos();
  }, []);

  useEffect(() => {
    obtenerPlanAbonado();
  }, []);

  const [indiceProducto, setIndiceProducto] = useState(null);

  const accionesProducto = (mes, indice, producto) => {
    Alert.alert(producto.nomProd, '¿Qué quieres hacer con este producto?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Modificar', onPress: () => openDialogProduct(mes, indice) },
      { text: 'Quitar del plan', style: 'destructive', onPress: () => {
        setPlan(prev => ({
          ...prev,
          [mes]: { ...prev[mes], productos: prev[mes].productos.filter((_, i) => i !== indice) },
        }));
      } },
    ]);
  };

  const openDialogProduct = (mes, indice = null) => {
    const producto = indice === null ? null : plan[mes].productos[indice];
    setIndiceProducto(indice);
    setMesSeleccionado(mes);
    setSelProd(producto?.codProd ?? '');
    setCantidad(String(producto?.cant ?? ''));
    setDigProduct(true);
  };

  const closeDialogProduct = () => {
    setOpenProd(false);
    setDigProduct(false);
  };

  const toggleMes = (mes) => {
    setMesAbierto((prev) => (prev === mes ? null : mes));
  };

  const guardarMes = () => {
    if (!mesSeleccionado || !selProd) return;
    if (!cantidadProductoValida(cantidad)) {
      Alert.alert('Cantidad incorrecta', 'Introduce una cantidad mayor que cero, por ejemplo 2,5 o 2.5.');
      return;
    }

    const productoSeleccionado = valorProd.find(
      (prod) => String(prod.codProd) === String(selProd)
    );

    if (!productoSeleccionado) return;

    const nuevoProd = {
      codProd: productoSeleccionado.codProd,
      nomProd: productoSeleccionado.nomProd,
      cant: cantidad,
    };

    setPlan((prev) => ({
      ...prev,
      [mesSeleccionado]: {
        ...prev[mesSeleccionado],
        productos: indiceProducto === null
          ? [...prev[mesSeleccionado].productos, nuevoProd]
          : prev[mesSeleccionado].productos.map((prod, i) => i === indiceProducto ? nuevoProd : prod),
      },
    }));

    setDigProduct(false);
    setMesSeleccionado(null);
    setSelProd('');
    setCantidad('');
  };

  const actualizaNutr = (mes, campo, valor) => {
    setPlan((prev) => ({
      ...prev,
      [mes]: {
        ...prev[mes],
        nutrientes: {
          ...prev[mes].nutrientes,
          [campo]: valor
        }
      }
    }))
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled">
      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, tabActiva === 'productos' && styles.tabActiva]}
          onPress={() => setTabActiva('productos')}
        >
          <Text style={[styles.textoTab, tabActiva === 'productos' && styles.textoTabActivo]}>
            Productos
          </Text>
        </Pressable>

        <Pressable
          style={[styles.tab, tabActiva === 'nutrientes' && styles.tabActiva]}
          onPress={() => setTabActiva('nutrientes')}
        >
          <Text style={[styles.textoTab, tabActiva === 'nutrientes' && styles.textoTabActivo]}>
            Nutrientes
          </Text>
        </Pressable>
      </View>

      <View style={styles.contenido}>
        {meses.map((mes, index) => (
          <View key={index} style={styles.accordion}>
            <Pressable style={styles.accordionHeader} onPress={() => toggleMes(mes)}>
              <Text style={styles.tituloMes}>{mes}</Text>
              <Text style={styles.iconoAccordion}>
                {mesAbierto === mes ? '−' : '+'}
              </Text>
            </Pressable>

            {mesAbierto === mes && (
              <View style={styles.accordionBody}>
                {tabActiva === 'productos' && (
                  <View>
                    {(plan[mes]?.productos || []).map(
                      (item, i) => (
                        <TouchableOpacity key={i} style={styles.card} onPress={() => accionesProducto(mes, i, item)}>
                          <Text style={styles.texto}>
                            {item.nomProd} - {item.cant}   ·   Editar
                          </Text>
                        </TouchableOpacity>
                      ))}

                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={() => openDialogProduct(mes)}
                    >
                      <Text style={styles.addButtonText}>+ Añadir producto</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {tabActiva === 'nutrientes' && (
                  <View>
                    <Text style={styles.texto}>Indica el objetivo total de cada nutriente. Déjalo vacío para usar el aporte de los productos. Si escribes 0, el objetivo será cero.</Text>
                    <View style={styles.fila}>
                      <Text>Macronutrientres</Text>
                      <Text>Mg / Hg</Text>
                    </View>
                    <View style={styles.fila}>
                      <Text> Fósforo (P)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.fosforo ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'fosforo', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={styles.fila}>
                      <Text> Nitrógeno (N)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.nitrogeno ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'nitrogeno', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={styles.fila}>
                      <Text> Potasio (K)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.potasio ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'potasio', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={styles.fila}>
                      <Text> Calcio (Ca)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.calcio ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'calcio', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={styles.fila}>
                      <Text>Micronutrientres</Text>
                      <Text>Mg / Hg</Text>
                    </View>
                    <View style={styles.fila}>
                      <Text> Hierro (Fe)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.hierro ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'hierro', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={styles.fila}>
                      <Text> Zinc (Zn)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.zinc ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'zinc', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={styles.fila}>
                      <Text> Manganeso (Mn)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.manganeso ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'manganeso', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                    <View style={styles.fila}>
                      <Text> Cobre (Cu)</Text>
                      <TextInput
                        style={styles.inputPequeno}
                        value={plan[mes]?.nutrientes?.cobre ?? ''}
                        onChangeText={(value) => actualizaNutr(mes, 'cobre', value)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>
        ))}
      </View>

      <Modal
        visible={digProduct}
        transparent
        animationType="slide"
        onRequestClose={closeDialogProduct}
      >
        <View style={styles.modalOverlay}
          {...cerrarSelectoresFuera(openProd && setOpenProd)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>Agregar producto</Text>

            <LeyendaObligatorios />
            <Text style={styles.label}>Clase de producto<Obligatorio /></Text>
            <View style={[styles.pickerContainer, { zIndex: 3000 }]}>
              <DropDownPicker
                open={openProd}
                setOpen={setOpenProd}

                value={selProd || null}

                items={valorProd.map((prod) => ({
                  label: String(prod.nomProd),
                  value: String(prod.codProd),
                }))}

                setValue={setSelProd}

                placeholder="Seleccione un producto"
                searchPlaceholder="Buscar producto..."
                {...selectorProps(setOpenProd)}
                maxHeight={220}
              />
            </View>

            <View style={planAbonado.campoModal}>
              <Text style={styles.label}>Cantidad utilizada<Obligatorio /></Text>
              <TextInput
                style={styles.input}
                value={cantidad}
                onChangeText={setCantidad}
                placeholder="Ingrese cantidad"
                keyboardType="decimal-pad"
              />

              <View>
                <TouchableOpacity style={styles.saveButton} onPress={guardarMes}>
                  <Text style={styles.saveButtonText}>Guardar producto</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelButton} onPress={closeDialogProduct}>
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <TouchableOpacity style={styles.button}
        onPress={guardarPlan}>
        <Text style={styles.textButton}>Guardar plan</Text>
      </TouchableOpacity>
      <Toast />
    </ScrollView >
  );
}

const styles = StyleSheet.create({
  container: base.pantallaConMargen,
  content: base.contenido,
  tabs: planAbonado.tabs,
  tab: planAbonado.tab,
  tabActiva: base.tabActiva,
  textoTab: planAbonado.textoTab,
  textoTabActivo: base.textoTabActivo,
  contenido: planAbonado.contenido,
  accordion: planAbonado.accordion,
  accordionHeader: planAbonado.accordionHeader,
  accordionBody: planAbonado.accordionBody,
  tituloMes: planAbonado.tituloMes,
  iconoAccordion: planAbonado.iconoAccordion,
  texto: planAbonado.texto,
  card: planAbonado.card,
  addButton: planAbonado.addButton,
  addButtonText: planAbonado.addButtonText,
  button: planAbonado.button,
  textButton: planAbonado.textButton,
  modalOverlay: planAbonado.modalOverlay,
  modalContent: planAbonado.modalContent,
  modalTitulo: planAbonado.modalTitulo,
  label: planAbonado.label,
  pickerContainer: base.anchoCompleto,
  input: planAbonado.input,
  cancelButton: formularios.cancelar,
  cancelButtonText: formularios.textoCancelar,
  saveButton: formularios.guardar,
  saveButtonText: formularios.textoGuardar,
  fila: planAbonado.fila,
  inputPequeno: planAbonado.inputPequeno,
});