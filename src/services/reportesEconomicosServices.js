import { API_URL } from "./api";
import { fetchAuth } from './authService';

export async function getCampanaActual() {
  const response = await fetchAuth(`${API_URL}/campanaActual`, { method: 'GET' });
  if (!response.ok) throw new Error('No se pudo consultar la campaña');
  const { anioCierre, ultimoAnioDisponible = anioCierre } = await response.json();
  if (!Number.isInteger(anioCierre)) throw new Error('Año de cierre incorrecto');
  return { anioCierre, ultimoAnioDisponible };
}

export async function getIngresosTotales(anioCierre) {
  const response = await fetchAuth(`${API_URL}/ingresosTotales?anioCierre=${anioCierre}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los ingresos");
  }

  return await response.json();
}

export async function getGastosTotales(anioCierre) {
  const response = await fetchAuth(`${API_URL}/gastossTotales?anioCierre=${anioCierre}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los gastos");
  }

  return await response.json();
}

export async function getGraficaCampos(anioCierre) {
  const response = await fetchAuth(`${API_URL}/graficaCampos?anioCierre=${anioCierre}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {
    throw new Error("Error al obtener los grafica campos");
  }

  return data;
}

export async function getDesgloseGastos(codCampo, anioCierre) {
  const response = await fetchAuth(`${API_URL}/desgloseGastosCampo?codCampo=${codCampo}&anioCierre=${anioCierre}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {

    throw new Error("Error al obtener el desglose de gastos por campo");
  }

  return data;
}

export async function getGraficaCultivos(anioCierre) {
  const response = await fetchAuth(`${API_URL}/graficaCultivos?anioCierre=${anioCierre}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {
    throw new Error("Error al obtener los grafica cultivos");
  }

  return data;
}

export async function getDesgloseGastosCultivo(codFruta, anioCierre) {
  const response = await fetchAuth(`${API_URL}/desgloseGastosCultivo?codFruta=${codFruta}&anioCierre=${anioCierre}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {

    throw new Error("Error al obtener el desglose de gastos por campo");
  }

  return data;
}