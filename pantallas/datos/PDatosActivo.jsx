import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { base } from '../../src/styles/base';
import { formularios } from '../../src/styles/formularios';
import { listas } from '../../src/styles/listas';
import { getActivos } from '../../src/services/activosService';

export default function PDatosActivo({ route }) {
    const { activo } = route.params;
    const [tipo, setTipo] = useState('Cargando…');

    useEffect(() => {
        let vigente = true;
        getActivos().then(tipos => {
            const encontrado = tipos.find(t => String(t.codTipActivo) === String(activo.codTipActivo));
            if (vigente) setTipo(encontrado?.nomActivo || activo.codTipActivo);
        }).catch(() => {
            if (vigente) setTipo(activo.codTipActivo);
        });
        return () => { vigente = false; };
    }, [activo.codTipActivo]);

    const campos = [
        ['Nombre del activo', activo.nomActivo],
        ['Tipo de activo', tipo],
        ['Código ROMA', activo.codRoma],
        ['Precio de compra', activo.txtImp && activo.txtImp + ' €'],
        ['Fecha de compra', activo.fechaActivo?.split('-').reverse().join('/')],
        ['Vida útil', activo.txtVidaUtil && activo.txtVidaUtil + (Number(activo.txtVidaUtil) === 1 ? ' año' : ' años')],
    ];

    return (
        <ScrollView style={base.pantallaConMargen} contentContainerStyle={base.contenido}>
            <View style={formularios.tarjetaFormulario}>
                {campos.map(([etiqueta, valor]) => (
                    <View key={etiqueta} style={formularios.campo}>
                        <Text style={formularios.etiqueta}>{etiqueta}</Text>
                        <Text selectable style={listas.textoMenu}>{valor || 'Sin indicar'}</Text>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
}
