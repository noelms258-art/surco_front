import { base } from '../../../src/styles/base';
import { formularios } from '../../../src/styles/formularios';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { getCultivos, getVariedades } from '../../../src/services/cultivosService';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';


export default function PAñadirExplotacion({ navigation, route }) {

    const exploEditar = route.params?.explotacion;

    const [txtNomCampo, setTxtNomCampo] = useState(exploEditar?.nomCampo ?? '');
    const [cultivos, setCultivos] = useState([]);
    const [selCultivo, setSelCultivo] = useState('');
    const [variedades, setVariedades] = useState([]);
    const [selVaried, setSelVaried] = useState('');
    const [txtNumArboles, setTxtNumArboles] = useState(exploEditar?.numArboles ?? '');
    const [txtMesCierre, setTxtMesCierre] = useState(exploEditar?.mesCierre ?? '');
    const [alquilado, setAlquilado] = useState(null);
    const [txtImpAlq, setTxtImpAlq] = useState(exploEditar?.impAlq ?? '');
    const [ultimoCierre, setUltimoCierre] = useState(false);

    const [openCultivos, setOpenCultivos] = useState(false);
    const [openVariedades, setOpenVariedades] = useState(false);

    const [errores, setErrores] = useState({});

    const obtenerCultivos = async () => {
        try {
            const data = await getCultivos();
            setCultivos(Array.isArray(data) ? data : [])
        } catch (error) {
            console.log('Error al recoger cultivos:', error)
        }
    }

    const obtenerVariedades = async () => {
        try {
            const data = await getVariedades(selCultivo);
            setVariedades(Array.isArray(data) ? data : [])
        } catch (error) {
            console.log('Error al recoger varieadades:', error)
        }
    }

    const guardarExplotacion = () => {
        const nuevosErrores = {};
        let mensajeError = '';

        const agregarError = (campo, mensaje) => {
            nuevosErrores[campo] = true;

            if (!mensajeError) {
                mensajeError = mensaje;
            }
        };

        if (!txtNomCampo) {
            agregarError('nomCampo', 'El nombre del campo es obligatorio')
        }

        if (!selCultivo) {
            agregarError('nomFruta', 'Se debe seleccionar un cultivo');
        }

        if (!selVaried) {
            agregarError('variedad', 'Se debe seleccionar una variedad')
        }

        if (!txtNumArboles) {
            agregarError('numArboles', 'la cantidad de abroles es obligatoria');
        }

        if (alquilado && !txtImpAlq) {
            agregarError('impAlq', 'Si el campo es alquilado se debe rellenar su coste')
        }

        if (!txtMesCierre) {
            agregarError('mesCierre', 'El mes de cierre es obligatorio')
        }

        setErrores(nuevosErrores);

        if (mensajeError) {
            mostrarError(mensajeError);
            return;
        }

        const explotacion = {
            nomCampo: txtNomCampo,
            nomFruta: selCultivo,
            nomVar: selVaried?.nomVar,
            codFruta: selVaried.codFruta,
            numArboles: txtNumArboles,
            alquilado: alquilado,
            impAlq: txtImpAlq,
            mesCierre: txtMesCierre,
            ultimoCierre: ultimoCierre
        };

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, explotacion)
        } else {
            route.params?.onAdd?.(explotacion);
        }

        navigation.goBack()
    }

    const cancelarActivo = () => {
        setTxtNomCampo('');
        setSelCultivo(null);
        setSelVaried(null);
        setTxtNumArboles('');
        setAlquilado(null);
        setTxtImpAlq('');
        setTxtMesCierre('');
        setUltimoCierre(null);
    };

    const limpiarError = (campo) => {
        setErrores(prev => ({
            ...prev,
            [campo]: false
        }));
    };

    const mostrarError = (mensaje) => {
        Toast.show({
            type: 'error',
            text1: mensaje,
            visibilityTime: 2000,
        });
    }

    useEffect(() => {
        obtenerCultivos();
    }, []);

    useEffect(() => {
        if (selCultivo) {
            obtenerVariedades();
        }
    }, [selCultivo]);

    useEffect(() => {
        if (exploEditar && cultivos.length > 0) {
            const explo = cultivos.find(
                (fruta) => fruta.nomFruta === exploEditar.nomFruta
            );

            if (explo) {
                setSelCultivo(explo.nomFruta);
            }
        }
    }, [exploEditar, cultivos]);

    useEffect(() => {
        if (exploEditar && variedades.length > 0) {
            const varFind = variedades.find(
                variedad =>
                    String(variedad.codFruta) ===
                    String(exploEditar.codFruta)
            );

            if (varFind) {
                setSelVaried(varFind);
            }
        }
    }, [exploEditar, variedades]);

    return (
        <ScrollView
            {...cerrarSelectoresFuera(
                openCultivos && setOpenCultivos,
                openVariedades && setOpenVariedades,
            )} style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled">
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nombre campo</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce el nombre'
                        style={[styles.textInput, errores.nomCampo && styles.inputError]}
                        value={txtNomCampo}
                        onChangeText={(text) => {
                            setTxtNomCampo(text);
                            limpiarError('nomCampo')
                        }} />
                </View>

                <View style={[styles.objeto, { zIndex: 3000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Cultivo</Text>
                    </View>
                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openCultivos}
                            setOpen={setOpenCultivos}

                            value={selCultivo || null}

                            items={cultivos.map((fruta) => ({
                                label: String(fruta.nomFruta),
                                value: String(fruta.nomFruta),
                            }))}

                            setValue={setSelCultivo}

                            placeholder="Seleccione un cultivo"

                            searchable={true}
                            searchPlaceholder="Buscar cultivo..."

                            {...selectorProps(setOpenCultivos, errores.nomFruta && styles.inputError)}
                            modalTitle='Seleccionar cultivo' />
                    </View>
                </View>

                <View style={[styles.objeto, { zIndex: 2000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Variedad</Text>
                    </View>

                    <View style={styles.pickerContainer}>
                        <DropDownPicker
                            open={openVariedades}
                            setOpen={setOpenVariedades}

                            value={
                                selVaried?.codFruta != null
                                    ? String(selVaried.codFruta) : null
                            }

                            items={variedades.map((variedad) => ({
                                label: variedad.nomVar,
                                value: String(variedad.codFruta),
                            }))}

                            setValue={(callback) => {
                                const valorActual =
                                    selVaried?.codFruta != null
                                        ? String(selVaried.codFruta) : null;

                                const codFruta = callback(valorActual);

                                if (!codFruta) {
                                    setSelVaried(null);
                                    return;
                                }

                                const varEncontrada = variedades.find(
                                    variedad =>
                                        String(variedad.codFruta) === String(codFruta)
                                );

                                setSelVaried(varEncontrada ?? null);
                            }}

                            placeholder="Seleccione una variedad"

                            searchable={true}
                            searchPlaceholder="Buscar variedad..."

                            {...selectorProps(setOpenVariedades, errores.variedad && styles.inputError)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nº arboles</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce el cantidad'
                        style={[styles.textInput, errores.numArboles && styles.inputError]}
                        value={txtNumArboles}
                        keyboardType="number-pad"
                        onChangeText={(text) => {
                            setTxtNumArboles(text);
                            limpiarError('numArboles')
                        }} />
                </View>

                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Alquilado</Text>
                        </View>

                        <TouchableOpacity style={[styles.fila, { marginBottom: 3 }]}
                            onPress={() => setAlquilado(alquilado === true ? null : true)}>
                            <Text style={formularios.margenDerecho}>Si</Text>
                            <View style={styles.checkbox}>
                                {alquilado === true && (
                                    <Text>✓</Text>
                                )}
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity style={styles.fila}
                            onPress={() => setAlquilado(alquilado === false ? null : false)}>
                            <Text style={formularios.margenDerecho}>No</Text>
                            <View style={styles.checkbox}>
                                {alquilado === false && (
                                    <Text>✓</Text>
                                )}
                            </View>

                        </TouchableOpacity>
                    </View>

                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}> Precio alquiler</Text>
                        </View>

                        <TextInput
                            placeholder='Introduce el cantidad'
                            style={[styles.textInput, errores.impAql && styles.inputError]}
                            value={txtImpAlq}
                            keyboardType="number-pad"
                            onChangeText={(text) => {
                                setTxtImpAlq(text);
                                limpiarError('impAlq')
                            }} />
                    </View>
                </View>

                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Mes cierre</Text>
                        </View>

                        <TextInput
                            placeholder='Introduce el mes'
                            style={[styles.textInput, errores.mesCierre && styles.inputError]}
                            value={txtMesCierre}
                            keyboardType="number-pad"
                            onChangeText={(text) => {
                                setTxtMesCierre(text);
                                limpiarError('mesCierre')
                            }} />
                    </View>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Ultimo cierre del año</Text>
                        </View>

                        <TouchableOpacity style={[styles.fila, { marginBottom: 3 }]}
                            onPress={() => setUltimoCierre(ultimoCierre === true ? null : true)}>
                            <Text style={formularios.margenDerecho}>Si</Text>
                            <View style={styles.checkbox}>
                                {ultimoCierre === true && (
                                    <Text>✓</Text>
                                )}
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity style={styles.fila}
                            onPress={() => setUltimoCierre(ultimoCierre === false ? null : false)}>
                            <Text style={formularios.margenDerecho}>No</Text>
                            <View style={styles.checkbox}>
                                {ultimoCierre === false && (
                                    <Text>✓</Text>
                                )}
                            </View>

                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <TouchableOpacity
                onPress={guardarExplotacion}
                style={styles.buttonGuardar}>
                <Text style={styles.textGuardar}>Guardar explotacion</Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={cancelarActivo}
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
    modalInfo: formularios.fondoModal,
    modalContent: formularios.modalAyuda,
    modalCabecera: base.cabeceraFila,
    textoInfo: formularios.textoInfo,
    cerrar: formularios.cerrarAyuda,
    textInput: formularios.entrada,
    buttonGuardar: formularios.guardar,
    buttonCancelar: formularios.cancelar,
    textGuardar: formularios.textoGuardar,
    textCancelar: formularios.textoCancelar,
    card: formularios.tarjetaFormulario,
    inputError: formularios.error,
    dobleFila: formularios.dobleFila,
    checkbox: formularios.checkbox,
})