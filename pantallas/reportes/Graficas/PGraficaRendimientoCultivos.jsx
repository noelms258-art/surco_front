import { useMemo } from 'react';
import { Text } from 'react-native';
import { GraficaRendimiento } from './PGraficaRendimientoCampos';

export default function PGraficaRendimientoCultivos({ graficaCultivos = [] }) {
    const conSuperficie = useMemo(() => graficaCultivos.filter(
        cultivo => Number.isFinite(cultivo.superficie) && cultivo.superficie > 0
    ), [graficaCultivos]);

    return (
        <>
            {conSuperficie.length < graficaCultivos.length && (
                <Text>Se han omitido los cultivos sin superficie válida.</Text>
            )}
            {(conSuperficie.length > 0 || graficaCultivos.length === 0) && (
                <GraficaRendimiento registros={conSuperficie} categoria="cultivo" />
            )}
        </>
    );
}
