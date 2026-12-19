import { GraficaMargen } from './PGraficaMargenCampo';

export default function PGraficaMargenCultivos({ graficaCultivos = [] }) {
    return <GraficaMargen registros={graficaCultivos} categoria="cultivo" />;
}
