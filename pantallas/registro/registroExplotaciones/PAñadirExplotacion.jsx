import { getSistemasRiegoRegistro } from '../../../src/services/registroService';
import { Obligatorio, LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { esPositivo } from '../../../src/utils/movimientos';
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
    const [superficie, setSuperficie] = useState(exploEditar?.superficie ?? '');
    const [seleccionados, setSeleccionados] = useState(exploEditar?.cultivos ?? []);
    const [cultivos, setCultivos] = useState([]);
    const [selCultivo, setSelCultivo] = useState('');
    const [variedades, setVariedades] = useState([]);
    const [selVaried, setSelVaried] = useState('');
    const [txtNumArboles, setTxtNumArboles] = useState('');
    const [txtMesCierre, setTxtMesCierre] = useState(exploEditar?.mesCierre ?? '');
    const [alquilado, setAlquilado] = useState(exploEditar?.alquilado ?? false);
    const [txtImpAlq, setTxtImpAlq] = useState(exploEditar?.impAlq ?? '');

    const [sistema, setSistema] = useState(exploEditar?.codSistemaRiego ?? null);
    const [openSistema, setOpenSistema] = useState(false);
    const [sistemas, setSistemas] = useState([]);
    const [falloRiego, setFalloRiego] = useState(false);
    const cargarSistemas = () => {
        setFalloRiego(false);
        getSistemasRiegoRegistro().then(setSistemas).catch(() => setFalloRiego(true));
    };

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

    const cultivoActual = () => {
        if (!selCultivo || !selVaried) return mostrarError('Selecciona el cultivo y la variedad');
        if (!/^[1-9][0-9]*$/.test(txtNumArboles)) return mostrarError('Introduce un número positivo de árboles');
        if (seleccionados.some(c => String(c.codFruta) === String(selVaried.codFruta))) {
            return mostrarError('Ya has añadido esta variedad');
        }
        return { nomFruta: selCultivo, nomVar: selVaried.nomVar, codFruta: selVaried.codFruta, numArboles: txtNumArboles };
    };

    const agregarCultivo = () => {
        const nuevo = cultivoActual();
        if (!nuevo) return;
        setSeleccionados(prev => [...prev, nuevo]);
        setSelCultivo('');
        setSelVaried(null);
        setTxtNumArboles('');
    };

    const guardarExplotacion = () => {
        const nuevosErrores = {};
        let mensajeError = '';

        const agregarError = (campo, mensaje) => {
            nuevosErrores[campo] = true;

            if (!mensajeError) {
                mensajeError = mensaje;
            }
        };

        if (!txtNomCampo.trim()) {
            agregarError('nomCampo', 'El nombre del campo es obligatorio')
        }

        if (!esPositivo(superficie)) agregarError('superficie', 'Introduce una superficie positiva en ha');

        if (alquilado && !esPositivo(txtImpAlq)) {
            agregarError('impAlq', 'Si el campo es alquilado se debe rellenar su coste')
        }

        if (!/^(0?[1-9]|1[0-2])$/.test(txtMesCierre)) {
            agregarError('mesCierre', 'Introduce un mes entre 1 y 12')
        }

        setErrores(nuevosErrores);

        if (mensajeError) {
            mostrarError(mensajeError);
            return;
        }

        const lista = [...seleccionados];
        if (selCultivo || selVaried || txtNumArboles || !lista.length) {
            const nuevo = cultivoActual();
            if (!nuevo) return;
            lista.push(nuevo);
        }
        const explotacion = {
            nomCampo: txtNomCampo,
            superficie,
            codSistemaRiego: sistema,
            nomSistemaRiego: sistemas.find(x => String(x.codSistemaRiego) === sistema)?.nomSistemaRiego,
            cultivos: lista,
            alquilado: alquilado,
            impAlq: txtImpAlq,
            mesCierre: txtMesCierre,
        };

        if (route.params?.index !== undefined) {
            route.params?.onUpdate?.(route.params.index, explotacion)
        } else {
            route.params?.onAdd?.(explotacion);
        }

        navigation.goBack()
    }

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
        cargarSistemas();
    }, []);

    useEffect(() => {
        let activo = true;
        setVariedades([]);
        setSelVaried(null);
        if (selCultivo) {
            getVariedades(selCultivo)
                .then(datos => { if (activo) setVariedades(datos); })
                .catch(() => { if (activo) mostrarError('No se pudieron cargar las variedades'); });
        }
        return () => { activo = false; };
    }, [selCultivo]);

    const requiereCultivo = !seleccionados.length || Boolean(selCultivo || selVaried || txtNumArboles);

    return (
        <ScrollView
            {...cerrarSelectoresFuera(
                openSistema && setOpenSistema,
                openCultivos && setOpenCultivos,
                openVariedades && setOpenVariedades,
            )} style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled">
            <LeyendaObligatorios />
            <View style={styles.card}>
                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nombre campo<Obligatorio /></Text>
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

                <View style={styles.objeto}>
                    <Text style={styles.texto}>Superficie (ha)<Obligatorio /></Text>
                    <TextInput style={[styles.textInput, errores.superficie && styles.inputError]}
                        placeholder="Ej. 2,50" keyboardType="decimal-pad" value={superficie}
                        onChangeText={valor => { setSuperficie(valor); limpiarError('superficie'); }} />
                </View>
                <View style={[styles.objeto, { zIndex: 4000 }]}>
                    <Text style={styles.texto}>Sistema de riego (opcional)</Text>
                    {falloRiego ? (
                        <TouchableOpacity onPress={cargarSistemas}>
                            <Text>No se cargaron los sistemas. Pulsa para reintentar.</Text>
                        </TouchableOpacity>
                    ) : (
                        <DropDownPicker open={openSistema} setOpen={setOpenSistema}
                            value={sistema} setValue={setSistema}
                            items={sistemas.map(x => ({
                                label: x.nomSistemaRiego.trim(), value: String(x.codSistemaRiego)
                            }))}
                            placeholder="Selecciona el sistema de riego"
                            searchPlaceholder="Buscar sistema de riego..."
                            {...selectorProps(setOpenSistema)} />
                    )}
                    {sistema && <TouchableOpacity onPress={() => setSistema(null)}>
                        <Text style={styles.textCancelar}>Quitar sistema de riego</Text>
                    </TouchableOpacity>}
                </View>
                {seleccionados.map(c => (
                    <View key={c.codFruta} style={styles.objeto}>
                        <Text style={styles.texto}>{c.nomFruta} · {c.nomVar} · {c.numArboles} árboles</Text>
                        <TouchableOpacity onPress={() => setSeleccionados(prev => prev.filter(item => item !== c))}>
                            <Text style={styles.textCancelar}>Quitar variedad</Text>
                        </TouchableOpacity>
                    </View>
                ))}

                <View style={[styles.objeto, { zIndex: 3000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Cultivo{requiereCultivo && <Obligatorio />}</Text>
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

                            searchPlaceholder="Buscar cultivo..."

                            {...selectorProps(setOpenCultivos, errores.nomFruta && styles.inputError)}
                            modalTitle='Seleccionar cultivo' />
                    </View>
                </View>

                <View style={[styles.objeto, { zIndex: 2000 }]}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Variedad{requiereCultivo && <Obligatorio />}</Text>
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

                            searchPlaceholder="Buscar variedad..."

                            {...selectorProps(setOpenVariedades, errores.variedad && styles.inputError)} />
                    </View>
                </View>

                <View style={styles.objeto}>
                    <View style={styles.fila}>
                        <Text style={styles.texto}>Nº de árboles{requiereCultivo && <Obligatorio />}</Text>
                    </View>

                    <TextInput
                        placeholder='Introduce la cantidad'
                        style={[styles.textInput, errores.numArboles && styles.inputError]}
                        value={txtNumArboles}
                        keyboardType="number-pad"
                        onChangeText={(text) => {
                            setTxtNumArboles(text);
                            limpiarError('numArboles')
                        }} />
                </View>

                <TouchableOpacity style={styles.buttonGuardar} onPress={agregarCultivo}>
                    <Text style={styles.textGuardar}>Añadir cultivo</Text>
                </TouchableOpacity>

                <View style={styles.dobleFila}>
                    <View style={styles.objeto}>
                        <View style={styles.fila}>
                            <Text style={styles.texto}>Alquilado</Text>
                        </View>

                        <TouchableOpacity style={[styles.fila, { marginBottom: 3 }]}
                            onPress={() => setAlquilado(true)}>
                            <Text style={formularios.margenDerecho}>Si</Text>
                            <View style={styles.checkbox}>
                                {alquilado === true && (
                                    <Text>✓</Text>
                                )}
                            </View>

                        </TouchableOpacity>

                        <TouchableOpacity style={styles.fila}
                            onPress={() => setAlquilado(false)}>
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
                            <Text style={styles.texto}> Precio alquiler{alquilado && <Obligatorio />}</Text>
                        </View>

                        <TextInput
                            placeholder='Introduce la cantidad'
                            style={[styles.textInput, errores.impAlq && styles.inputError]}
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
                            <Text style={styles.texto}>Mes cierre<Obligatorio /></Text>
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
                </View>
            </View>

            <TouchableOpacity
                onPress={guardarExplotacion}
                style={styles.buttonGuardar}>
                <Text style={styles.textGuardar}>Guardar explotación</Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => navigation.goBack()}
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