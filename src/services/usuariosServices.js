import { API_URL } from "./api";
import { fetchAuth } from './authService';


export async function getCamposByUser() {
  const response = await fetchAuth(`${API_URL}/usuarios/campos`,
    {
      method: "GET",
      headers: {
      }
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener los campos por usuario");
  }

  return await response.json();
}

export async function getTerceros() {
  const response = await fetchAuth(`${API_URL}/terceros`,
    {
      method: "GET",
      headers: {
      }
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener terceros");
  }

  return await response.json();
}

export async function getCampo(codCampo) {
  const response = await fetchAuth(`${API_URL}/usuario/${codCampo}/campo`,
    {
      method: "GET",
      headers: {
      }
    }
  );

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);
  if (!response.ok) {


    throw new Error("No se pudo consultar la explotación");
  }

  return data;
}