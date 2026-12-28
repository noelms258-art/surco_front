import { API_URL } from "./api";
import { fetchAuth } from './authService';

export async function getTipIngresos() {
    const response = await fetchAuth(`${API_URL}/ingresos`, {
        method: 'GET',
        headers: {
        'Content-Type': 'application/json',
    }});

    const data = await response.json();

    if (!response.ok) {
        console.log("ERROR:", data);
        throw new Error("Error al obtener los tipos de ingresos");
    }

    console.log(data);

    return data;
}

export async function insertIngresos(ingresos) {
  console.log(ingresos)
  const response = await fetchAuth(`${API_URL}/ingresos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ingresos: ingresos
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al insertar ingresos");
  }

  return await response.json();
}
