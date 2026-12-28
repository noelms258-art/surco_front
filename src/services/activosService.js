import { API_URL } from "./api";
import { fetchAuth } from './authService';

export async function getActivos() {
  const response = await fetch(`${API_URL}/activos`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los activos");
  }

  return await response.json();
}

export async function insertActivos(activos) {
  console.log(activos)
  const response = await fetchAuth(`${API_URL}/activos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      activos: activos
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al insertar activos");
  }

  return await response.json();
}

export async function getActivosCliente() {
  const response = await fetchAuth(`${API_URL}/activosCliente`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los activos");
  }

  return await response.json();
}