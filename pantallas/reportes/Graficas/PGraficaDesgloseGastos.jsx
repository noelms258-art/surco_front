import React from 'react';
import { desglose } from '../../../src/styles/desglose';
import { paleta } from '../../../src/styles/paleta';
import { reportes } from '../../../src/styles/reportes';

import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { prepararDesgloseGastos } from '../../../src/utils/desgloseGastosUtils';

function punto(angulo) {
    return [130 + 104 * Math.sin(angulo), 130 - 104 * Math.cos(angulo)];
}

function AnilloGastos({ datos, total }) {
    let acumulado = 0;
    return (
        <Svg width="100%" height="100%" viewBox="0 0 260 260">
            {datos.map(({ id, value, color }) => {
                const parte = value / total;
                const inicio = acumulado;
                acumulado += parte * 2 * Math.PI;
                const [x, y] = punto((inicio + acumulado) / 2);
                const hueco = Math.min(0.014, (acumulado - inicio) / 5);
                const desde = punto(inicio + hueco).join(' ');
                const hasta = punto(acumulado - hueco).join(' ');
                const largo = acumulado - inicio - 2 * hueco > Math.PI ? 1 : 0;
                return (
                    <React.Fragment key={id}>
                        {datos.length === 1 ? (
                            <Circle cx={130} cy={130} r={104} fill="none" stroke={color} strokeWidth={44} />
                        ) : (
                            <Path d={'M ' + desde + ' A 104 104 0 ' + largo + ' 1 ' + hasta}
                                fill="none" stroke={color} strokeWidth={44} />
                        )}
                        {parte >= 0.05 && (
                            <SvgText x={x} y={y + 4} textAnchor="middle" fontSize={12}
                                fontWeight="bold" fill={paleta.superficie}>
                                {Math.round(parte * 100) + '%'}
                            </SvgText>
                        )}
                    </React.Fragment>
                );
            })}
        </Svg>
    );
}

export default function PGraficaDesgloseGastos({ desgloseGastos = null}) {

    const datosGrafica = prepararDesgloseGastos(desgloseGastos);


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
                <Text style={styles.descripcion}>Porcentaje por concepto de gasto</Text>

                {datosGrafica.length > 0 ? (
                    <View style={styles.grafica}>

                        <AnilloGastos datos={datosGrafica} total={totalGastos} />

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
