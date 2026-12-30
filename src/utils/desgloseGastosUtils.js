import { COLORES_GASTOS } from '../styles/commonStyles';

const nombres = {
    iva: 'IVA',
    operativos: 'Operativos',
    administrativos: 'Administrativos',
    salarios: 'Salarios',
    activos: 'Activos',
    productos: 'Productos',
};

export const prepararDesgloseGastos = (desgloseGastos) => {
    if (!desgloseGastos) return [];

    return Object.entries(desgloseGastos)
        .filter(([clave, valor]) =>
            Object.prototype.hasOwnProperty.call(nombres, clave) &&
            Number.isFinite(Number(valor)) &&
            Number(valor) > 0
        )
        .map(([clave, valor]) => ({
            id: clave,
            label: nombres[clave],
            value: Number(valor),
            color: COLORES_GASTOS[clave]
        }));
};