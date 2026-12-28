import { API_URL } from "./api";
import { fetchAuth } from './authService';

export async function getCumplimientoResumen(codCampo) {
  const response = await fetchAuth(`${API_URL}/cumplimiento/resumen?codCampo=${codCampo}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  const data = await response.json();

  if (!response.ok) {
    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener los productos faltantes de cumplimiento: ");
  }


  return data;
}

export async function getCumplimientoTotal(codCampo) {
  const response = await fetchAuth(`${API_URL}/cumplimiento/total?codCampo=${codCampo}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  },
  );

  const data = await response.json();

  if (!response.ok) {
    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener los productos faltantes de cumplimiento: ");
  }


  return data;
}

export async function getCumplimientoMacros(codCampo) {
  const response = await fetchAuth(`${API_URL}/cumplimiento/macros?codCampo=${codCampo}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  const data = await response.json();

  if (!response.ok) {
    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener las macros faltantes de cumplimiento: ");
  }

  console.log("RESPUESTA REAL:", data);


  return data;
}

export async function getCumplimientoProductos(codCampo) {
  const response = await fetchAuth(`${API_URL}/cumplimiento/productos?codCampo=${codCampo}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  const data = await response.json();

  if (!response.ok) {
    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener los macros faltantes de cumplimiento: ");
  }

  console.log("RESPUESTA REAL:", data);


  return data;
}