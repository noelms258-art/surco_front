import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { base } from '../../../src/styles/base';
import { paleta } from '../../../src/styles/paleta';
import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput, ActivityIndicator, Keyboard } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import DropDownPicker from 'react-native-dropdown-picker';
import { selectorProps, cerrarSelectoresFuera } from '../../../src/utils/selectorScroll';
import { getCultivos, getVariedades } from '../../../src/services/cultivosService';

export default function PAñadirCultivo({ navigation, route }) {

    const fruta = route.params?.fruta;
    const codCampo = route.params?.codCampo;

    const [cultivos, setCultivos] = useState([]);
    const [variedades, setVariedades] = useState([]);

    const [cargandoCultivos, setCargandoCultivos] = useState(true);
    const [cargandoVariedades, setCargandoVariedades] = useState(false);
    const [errorCultivos, setErrorCultivos] = useState(false);
    const [errorVariedades, setErrorVariedades] = useState(false);

    const [openCultivo, setOpenCultivo] = useState(false);
    const [openVariedad, setOpenVariedad] = useState(false);

    const [selCultivo, setSelCultivo] = useState(
        fruta?.nomFruta ?? null
    );

    const [selVariedad, setSelVariedad] = useState(
        fruta?.codFruta ?? null
    );

    const [numArboles, setNumArboles] = useState(
        String(fruta?.numArboles ?? '')
    );

    useEffect(() => {
        let activo = true;
        const cargarCultivos = async () => {
            try {
                setCargandoCultivos(true);
                setErrorCultivos(false);
                const data = await getCultivos();
                if (!activo) return;
                setCultivos(Array.isArray(data) ? data : []);
            } catch (error) {
                if (!activo) return;
                console.log('Error obteniendo cultivos:', error);
                setErrorCultivos(true);
            } finally {
                if (activo) {
                    setCargandoCultivos(false);
                }
            }
        };
        cargarCultivos();
        return () => {
            activo = false;
        };

    }, []);

    useEffect(() => {

        if (!selCultivo) {
            setVariedades([]);
            setCargandoVariedades(false);
            setErrorVariedades(false);
            return;
        }

        let activo = true;

        setVariedades([]);
        setCargandoVariedades(true);
        setErrorVariedades(false);

        const cargarVariedades = async () => {

            try {
                const data = await getVariedades(selCultivo);
                if (!activo) return;
                setVariedades(Array.isArray(data) ? data : []);
            } catch (error) {

                if (!activo) return;

                console.log('Error obteniendo variedades:', error);
                setErrorVariedades(true);

            } finally {
                if (activo) {
                    setCargandoVariedades(false);
                }
            }
        };
        cargarVariedades();
        return () => {
            activo = false;
        };

    }, [selCultivo]);

    const cambiarCultivo = (nuevoCultivo) => {

        if (nuevoCultivo !== selCultivo) {
            setSelCultivo(nuevoCultivo);
            setSelVariedad(null);
            setVariedades([]);
        }

        setOpenCultivo(false);
    };

    const cambiarVariedad = (nuevaVariedad) => {
        setSelVariedad(nuevaVariedad);
        setOpenVariedad(false);
    };

    const arbolesValidos =
        numArboles.trim() !== '' &&
        /^\d+$/.test(numArboles.trim()) &&
        Number.isSafeInteger(Number(numArboles));

    const variedadExiste = variedades.some(
        v => String(v.codFruta) === String(selVariedad)
    );

    const formularioValido =
        !!selCultivo &&
        variedadExiste &&
        arbolesValidos &&
        !cargandoCultivos &&
        !cargandoVariedades &&
        !errorCultivos &&
        !errorVariedades;

    const guardarCultivo = () => {

        if (!formularioValido) return;
        const datos = {
            codCampo: codCampo,
            codFrutaAnterior: fruta?.codFruta ?? null,
            codFruta: selVariedad,
            numArboles: Number(numArboles)
        };
        console.log('Datos para guardar:', datos);
    };

    return (
        <View style={styles.overlay}
            {...cerrarSelectoresFuera(
                openCultivo && setOpenCultivo,
                openVariedad && setOpenVariedad,
            )}>
            <View style={styles.dialog}>
                <View style={styles.header}>
                    <Text style={styles.title}>
                        {fruta ? 'Modificar cultivo' : 'Añadir cultivo'}
                    </Text>
                    <Pressable
                        onPress={() => navigation.goBack()}
                        hitSlop={10}>
                        <MaterialIcons
                            name="close"
                            size={24}
                            color={paleta.texto}/>
                    </Pressable>
                </View>

                {cargandoCultivos ? (
                    <View style={styles.loading}>
                        <ActivityIndicator
                            size="large"
                            color="#4C7654"/>
                        <Text style={styles.loadingText}>
                            Cargando cultivos...
                        </Text>
                    </View>
                ) : errorCultivos ? (
                    <View style={styles.loading}>
                        <Text style={styles.errorText}>
                            No se han podido cargar los cultivos.
                        </Text>
                    </View>
                ) : (
                    <ScrollView
                        style={styles.container}
                        contentContainerStyle={styles.content}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        nestedScrollEnabled={true}>

                        <LeyendaObligatorios />
                        <View style={styles.selectorCultivo}>
                            <Text style={styles.label}>Cultivo<Obligatorio /></Text>
                            <DropDownPicker
                                open={openCultivo}
                                value={selCultivo}

                                items={cultivos.map(c => ({
                                    label: c.nomFruta,
                                    value: c.nomFruta
                                }))}
                                setOpen={setOpenCultivo}
                                setValue={(callback) => {
                                    const nuevo = typeof callback === 'function'
                                        ? callback(selCultivo)
                                        : callback;

                                    cambiarCultivo(nuevo);
                                }}
                                onOpen={() => {
                                    Keyboard.dismiss();
                                    setOpenVariedad(false);
                                }}
                                placeholder="Seleccionar cultivo"
                                searchPlaceholder="Buscar cultivo..."
                                {...selectorProps(setOpenCultivo)}
                                maxHeight={180}
                                closeAfterSelecting={true}/>
                        </View>

                        <View style={styles.selectorVariedad}>
                            <Text style={styles.label}>Variedad<Obligatorio /></Text>
                            <DropDownPicker
                                open={openVariedad}
                                value={selVariedad}
                                items={variedades.map(v => ({
                                    label: v.variedad,
                                    value: v.codFruta
                                }))}
                                setOpen={setOpenVariedad}
                                setValue={(callback) => {
                                    const nuevo = typeof callback === 'function'
                                        ? callback(selVariedad)
                                        : callback;

                                    cambiarVariedad(nuevo);
                                }}
                                onOpen={() => {
                                    Keyboard.dismiss();
                                    setOpenCultivo(false);
                                }}
                                placeholder={
                                    cargandoVariedades
                                        ? 'Cargando variedades...'
                                        : 'Seleccionar variedad'
                                }
                                searchPlaceholder="Buscar variedad..."
                                disabled={
                                    !selCultivo ||
                                    cargandoVariedades ||
                                    errorVariedades
                                }
                                {...selectorProps(setOpenVariedad)}
                                maxHeight={180}
                                closeAfterSelecting={true}/>

                            {cargandoVariedades && (
                                <ActivityIndicator
                                    size="small"
                                    color="#4C7654"
                                    style={styles.indicadorVariedades}/>
                            )}

                            {errorVariedades && (
                                <Text style={styles.errorText}>
                                    No se han podido cargar las variedades.
                                </Text>
                            )}

                        </View>

                        <View style={styles.campoInput}>
                            <Text style={styles.label}>Número de árboles<Obligatorio /></Text>
                            <TextInput
                                style={styles.input}
                                value={numArboles}
                                onChangeText={setNumArboles}
                                keyboardType="number-pad"
                                placeholder="Introduce el número de árboles"
                                placeholderTextColor="#8A918B"/>
                        </View>

                        <View style={styles.botones}>

                            <Pressable
                                style={styles.cancelar}
                                onPress={() => navigation.goBack()}>
                                <Text style={styles.textoCancelar}>Cancelar</Text>
                            </Pressable>
                            <Pressable
                                style={[
                                    styles.guardar,
                                    !formularioValido && styles.disabled
                                ]}
                                disabled={!formularioValido}
                                onPress={guardarCultivo}>
                                <Text style={styles.textoGuardar}>Guardar</Text>
                            </Pressable>
                        </View>
                    </ScrollView>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    dialog: {
        width: '100%',
        maxWidth: 450,
        maxHeight: '85%',
        minHeight: 200,
        backgroundColor: paleta.fondo,
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 10,
        shadowColor: paleta.negro,
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E0D5',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: paleta.texto,
    },
    container: {
        flexGrow: 0,
    },
    content: {
        padding: 20,
        paddingBottom: 30,
    },
    selectorCultivo: {
        zIndex: 3000,
        marginBottom: 16,
    },
    selectorVariedad: {
        zIndex: 2000,
        marginBottom: 16,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: paleta.texto,
        marginBottom: 8,
    },
    indicadorVariedades: base.margenSuperior,
    campoInput: {
        zIndex: 1000,
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: paleta.bordeIcono,
        backgroundColor: paleta.superficie,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: paleta.texto,
        minHeight: 50,
    },
    botones: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 22,
    },
    cancelar: {
        flex: 1,
        backgroundColor: paleta.superficie,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: paleta.bordeIcono,
        alignItems: 'center',
    },
    guardar: {
        flex: 1,
        backgroundColor: '#4C7654',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabled: {
        opacity: 0.5,
    },
    textoCancelar: {
        color: paleta.texto,
        fontWeight: '600',
    },
    textoGuardar: base.textoActivo,
    loading: {
        padding: 35,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
        color: '#647268',
    },
    errorText: {
        fontSize: 13,
        color: '#B3261E',
        textAlign: 'center',
        marginTop: 8,
    },
});
