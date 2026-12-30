import { LeyendaObligatorios } from '../../../src/components/Obligatorio';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { base } from '../../../src/styles/base';
import { formularios as f } from '../../../src/styles/formularios';
import { decimal, s } from './PCamposActuacion';
import { Selector, Entrada, Eleccion, items, useSelectores } from './PCamposFertilizacion';
import { dosis, unidad, proveedor, estiercol, residuo, validarProducto } from '../../../src/utils/fertilizacion';

export default function PProductoFertilizacion({ datos, total, productos, indice, cerrar, aceptar }) {
    const [item, setItem] = useState(productos[indice] || {});
    const [error, informar] = useState('');
    const { fuera, picker } = useSelectores('compra','material','tratamiento');
    const otros = productos.filter((_, i) => i !== indice);
    const compra = datos.compras.find(x => x.codGasto === item.codGasto);
    const material = item.material;
    const codigo = estiercol(material) ? 'REGA' : 'NIMA';
    const ud = unidad(compra?.unidad);
    const disponibles = datos.compras.filter(x => !otros.some(o => o.codGasto === x.codGasto));
    const cambiar = cambios => { informar(''); setItem({ ...item, ...cambios }); };

    function elegirCompra(id) {
        const c = disponibles.find(x => x.codGasto === id);
        informar('');
        setItem({ codGasto: id, codProd: c?.codProd, material: c?.codMaterialFertilizante ?? null });
    }

    function guardar() {
        const aviso = validarProducto(item, datos, otros);
        if (aviso) return informar(aviso);
        aceptar(item);
    }

    return <Modal visible animationType="slide" onRequestClose={cerrar}>
        <SafeAreaView style={base.pantalla}>
            <KeyboardAvoidingView style={base.flexible} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView style={base.pantallaConMargen} contentContainerStyle={[base.contenido, s.bloque]}
                    nestedScrollEnabled keyboardShouldPersistTaps="handled" {...fuera}>
                    <Text style={s.titulo}>{productos[indice] ? 'Editar producto' : 'Añadir producto'}</Text>
                    <LeyendaObligatorios />
                    <Selector obligatorio titulo="Producto comprado" control={picker('compra')} valor={item.codGasto}
                        cambiar={elegirCompra} opciones={disponibles.map(c => ({ value: c.codGasto,
                            label: [c.nomProd, c.fecha, decimal(c.disponible) + ' ' + unidad(c.unidad), '#' + c.codGasto].filter(Boolean).join(' · ')
                        }))} />
                    {!compra && <Text style={f.textoInfo}>Selecciona una compra con stock disponible. Cada compra se añade una sola vez.</Text>}
                    {compra && <>
                        <View style={s.tarjeta}>
                            <Text style={f.etiquetaCampo}>Disponible · {decimal(compra.disponible)} {ud}</Text>
                            <Entrada obligatorio titulo={'Cantidad utilizada (' + ud + ')'} numerica valor={item.cantidad}
                                cambiar={cantidad => cambiar({ cantidad })} />
                            <Text style={f.etiquetaCampo}>Dosis media · {dosis(item.cantidad, total, ud) || 'Pendiente de cantidad y superficie'}</Text>
                        </View>
                        <Selector obligatorio titulo="Material fertilizante" control={picker('material')} valor={material}
                            opciones={items(datos.materiales, 'MaterialFertilizante')}
                            cambiar={id => {
                                informar('');
                                setItem({ codGasto: item.codGasto, codProd: item.codProd, cantidad: item.cantidad, material: id });
                            }} />
                        {proveedor(material) && <>
                            <Entrada obligatorio titulo="Empresa suministradora" valor={item.empresa} cambiar={empresa => cambiar({ empresa })} />
                            {(estiercol(material) || residuo(material)) &&
                                <Eleccion obligatorio titulo="Identificación del suministrador" valor={item.tipoId || 'NIF'}
                                    opciones={[['NIF','NIF'],[codigo,codigo]]} cambiar={tipoId => cambiar({ tipoId, identificador: '' })} />}
                            <Entrada obligatorio titulo={item.tipoId || 'NIF'} valor={item.identificador} cambiar={identificador => cambiar({ identificador })} />
                        </>}
                        {estiercol(material) && <Selector titulo="Tratamiento del estiércol" control={picker('tratamiento')}
                            opciones={items(datos.tratamientosEstiercol,'TratamientoEstiercol')} valor={item.tratamiento}
                            cambiar={tratamiento => cambiar({ tratamiento })} />}
                        {material === '22' && <Eleccion obligatorio titulo="¿Dispones del documento de aplicación de lodos?"
                            valor={item.documento} cambiar={documento => cambiar({ documento })} />}
                    </>}
                    {!!error && <Text style={s.error}>{error}</Text>}
                    <Pressable style={f.guardar} onPress={guardar}>
                        <Text style={f.textoGuardar}>{productos[indice] ? 'Guardar cambios' : 'Añadir producto'}</Text>
                    </Pressable>
                    <Pressable style={f.cancelar} onPress={cerrar}><Text style={f.textoCancelar}>Cancelar</Text></Pressable>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    </Modal>;
}
