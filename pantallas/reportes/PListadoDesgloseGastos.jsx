import { base } from '../../src/styles/base';
import { paleta } from '../../src/styles/paleta';
import { reportes } from '../../src/styles/reportes';

import { View, Text, StyleSheet } from 'react-native';
import { prepararDesgloseGastos } from '../../src/utils/desgloseGastosUtils';

export default function PListadoDesgloseGastos({
    desgloseGastos = null
}) {

    const datos = prepararDesgloseGastos(desgloseGastos);

    const totalGastos = datos.reduce(
        (total, gasto) => total + gasto.value,
        0
    );

    const formatearImporte = (importe) => {
        return Number(importe).toLocaleString('es-ES', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }) + ' €';
    };

    const calcularPorcentaje = (importe) => {
        if (totalGastos <= 0) return 0;

        return (importe / totalGastos) * 100;
    };

    return (
        <View style={styles.contenedor}>
            <View style={styles.card}>

                {datos.length > 0 ? (
                    <>
                        {datos.map((gasto, index) => (

                            <View
                                key={gasto.id}
                                style={[
                                    styles.fila,
                                    index === datos.length - 1 &&
                                        styles.ultimaFila
                                ]}>

                                <View
                                    style={[
                                        styles.indicador,
                                        {
                                            backgroundColor: gasto.color
                                        }]}/>

                                <View style={styles.informacion}>

                                    <Text style={styles.nombre}>
                                        {gasto.label}
                                    </Text>

                                    <Text style={styles.porcentaje}>
                                        {calcularPorcentaje(
                                            gasto.value
                                        ).toLocaleString('es-ES', {
                                            maximumFractionDigits: 1
                                        })}% del gasto
                                    </Text>

                                </View>

                                <Text style={styles.importe}>
                                    {formatearImporte(gasto.value)}
                                </Text>

                            </View>
                        ))}

                        <View style={styles.filaTotal}>
                            <Text style={styles.textoTotal}>
                                Total de gastos
                            </Text>

                            <Text style={styles.importeTotal}>
                                {formatearImporte(totalGastos)}
                            </Text>
                        </View>
                    </>
                ) : (
                    <Text style={styles.sinDatos}>No hay gastos registrados</Text>
                )}

            </View>
        </View>
    );
}

const styles = StyleSheet.create({

    contenedor: reportes.contenedorDesglose,

    titulo: {
        fontSize: 13,
        fontWeight: '600',
        color: paleta.textoInfo,
        marginBottom: 8,
    },

    card: {
        backgroundColor: paleta.superficie,
        borderRadius: 18,
        paddingHorizontal: 16,
    },

    fila: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: paleta.linea,
    },

    ultimaFila: base.ultimaFila,

    indicador: {
        width: 23,
        height: 23,
        borderRadius: 5,
        marginRight: 13,
    },

    informacion: base.flexible,

    nombre: {
        fontSize: 12,
        fontWeight: '600',
        color: '#222',
    },

    porcentaje: {
        fontSize: 10,
        color: paleta.grisCalido,
        marginTop: 5,
    },

    importe: {
        fontSize: 12,
        fontWeight: '600',
        color: '#222',
        marginLeft: 8,
    },

    filaTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: paleta.linea,
    },

    textoTotal: {
        fontSize: 12,
        fontWeight: 'bold',
        color: paleta.verde,
    },

    importeTotal: {
        fontSize: 13,
        fontWeight: 'bold',
        color: paleta.verde,
    },

    sinDatos: {
        fontSize: 12,
        color: paleta.grisCalido,
        textAlign: 'center',
        paddingVertical: 20,
    },
});
