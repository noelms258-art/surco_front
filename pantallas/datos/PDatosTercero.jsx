import { ScrollView, Text, View } from 'react-native';
import { base } from '../../src/styles/base';
import { formularios } from '../../src/styles/formularios';
import { listas } from '../../src/styles/listas';

export default function PDatosTercero({ route }) {
    const { tercero } = route.params;
    const campos = [
        ['Nombre', tercero.nomTercero],
        ['Apellidos', tercero.apellTercero],
        ['DNI / NIE / NIF', tercero.dniTercero],
        ['Correo electrónico', tercero.correoTercero],
        ['Asalariado', tercero.asalariado ? 'Sí' : 'No'],
    ];
    if (tercero.asalariado) {
        campos.push(
            ['Salario bruto anual', tercero.salario && tercero.salario + ' €'],
            ['Horas mensuales', tercero.horario],
        );
    }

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
