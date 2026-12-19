import { desglose } from '../../../src/styles/desglose';
import { paleta } from '../../../src/styles/paleta';
import { reportes } from '../../../src/styles/reportes';

import { View, Text, StyleSheet } from 'react-native';
import { PolarChart, Pie } from 'victory-native';
import { useFont } from '@shopify/react-native-skia';
import { prepararDesgloseGastos } from '../../../src/utils/desgloseGastosUtils';

export default function PGraficaDesgloseGastos({ desgloseGastos = null}) {

    const font = useFont(
        require('../../../assets/fonts/Roboto-Regular.ttf'),
        12
    );

    const datosGrafica = prepararDesgloseGastos(desgloseGastos);
    console.log(datosGrafica)

    const totalGastos = datosGrafica.reduce(
        (total, gasto) => total + gasto.value,
        0
    );

    const formatearImporte = (importe) =>
        Number(importe).toLocaleString('es-ES', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }) + ' €';

    return (
        <View style={styles.contenedor}>

            <View style={styles.cardGrafica}>
                <Text style={styles.descripcion}>Importe en miles por concepto de gasto</Text>

                {datosGrafica.length > 0 ? (
                    <View style={styles.grafica}>

                        <PolarChart
                            data={datosGrafica}
                            labelKey="label"
                            valueKey="value"
                            colorKey="color">
                            <Pie.Chart innerRadius="65%">
                                {({ slice }) => (
                                    <>
                                        <Pie.Slice>
                                            {font && slice.sweepAngle >= 18 && (
                                                <Pie.Label
                                                    font={font}
                                                    color={paleta.superficie}
                                                    text={String(
                                                        Math.round(slice.value / 1000)
                                                    )}/>
                                            )}
                                        </Pie.Slice>

                                        <Pie.SliceAngularInset
                                            angularInset={{
                                                angularStrokeWidth: 3,
                                                angularStrokeColor: paleta.superficie
                                            }}/>
                                    </>
                                )}
                            </Pie.Chart>
                        </PolarChart>

                        <View
                            style={styles.centro}
                            pointerEvents="none">
                            <Text
                                style={styles.total}
                                numberOfLines={1}
                                adjustsFontSizeToFit>
                                {formatearImporte(totalGastos)}
                            </Text>

                            <Text style={styles.subtitulo}>Gasto total</Text>
                        </View>
                    </View>

                ) : (
                    <View style={styles.sinDatos}>
                        <Text style={styles.sinDatosTexto}>No hay gastos registrados</Text>
                    </View>
                )}

            </View>
        </View>
    );
}

const styles = StyleSheet.create({

    contenedor: reportes.contenedorDesglose,

    cardGrafica: desglose.cardGrafica,

    titulo: desglose.titulo,

    descripcion: desglose.descripcion,

    grafica: desglose.grafica,

    centro: desglose.centro,

    total: desglose.total,

    subtitulo: desglose.subtitulo,

    sinDatos: desglose.sinDatos,

    sinDatosTexto: desglose.sinDatosTexto,

});
