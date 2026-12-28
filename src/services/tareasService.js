import { API_URL } from "./api";
import { fetchAuth } from './authService';


export async function getTareas() {
  const response = await fetchAuth(`${API_URL}/tareas`,
    {
      method: "GET",
      headers: {
      }
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener tareas");
  }

  return await response.json();
}

export async function insertTareas(tareas) {
  const response = await fetchAuth(`${API_URL}/tareas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tareas: tareas
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al insertar tareas");
  }

  return await response.json();
}