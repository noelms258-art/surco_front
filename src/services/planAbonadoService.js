import { validarPlanAbonado } from '../utils/planAbonado';
import { API_URL } from "./api";
import { fetchAuth } from './authService';

export async function guardarPlanAbon(codCampo, nomCampo, plan) {
    validarPlanAbonado(plan);
    const body = {
        codCampo: codCampo,
        nomCampo: nomCampo,
        meses: plan
    }

    const response = await fetchAuth(`${API_URL}/planAbonado`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    const data = await response.json();
    // Admitir también la respuesta [resultado, estado] del backend anterior.
    const [resultado, estado] = Array.isArray(data) ? data : [data, response.status];
    if (!response.ok || estado >= 400 || resultado?.ok !== true) {
        throw new Error(estado === 400 && resultado?.error
            ? resultado.error : 'No se pudo guardar el plan');
    }

    return resultado;
}

export async function getPlanAbon(codCampo) {
    const response = await fetchAuth(`${API_URL}/planAbonado?codCampo=${codCampo}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        }
    });

    if (!response.ok) {
        throw new Error("Error al obtener el plan de abonado");
    }

    return await response.json();
}