import { API_URL } from "./api";
import { fetchAuth } from './authService';

export async function getProductos(clase) {
  const response = await fetchAuth(`${API_URL}/${clase}/productos`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener productos");
  }

  return await response.json();
}

export async function getProductosUser() {
  const response = await fetchAuth(`${API_URL}/productosUser`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  const data = await response.json();
  console.log("RESPUESTA REAL:", data);
  
  if (!response.ok) {
    throw new Error("Error al insertar activos");
  }

  return data;
}

export async function getProductosClases() {
  const response = await fetchAuth(`${API_URL}/clases`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error("Error al obtener los campos");
  }

  return await response.json();
}