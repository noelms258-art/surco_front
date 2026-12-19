import { GraficaBeneficios } from './PGraficaBeneficiosCampos';

export default function PGraficaBeneficiosCultivos({ graficaCultivos = [] }) {
    return <GraficaBeneficios registros={graficaCultivos} categoria="cultivo" />;
}
