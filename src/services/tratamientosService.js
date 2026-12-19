import { API_URL } from "./api";
import AsyncStorage from '@react-native-async-storage/async-storage';


export async function insertTratamiento(tratamientos, codCampo) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/tratamientos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      tratamientos: tratamientos,
      campo: codCampo
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al insertar activos");
  }

  return await response.json();
}

export async function getProblemas(tipProblema) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/${tipProblema}/problemas`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    },
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener los problemas");
  }

  return await response.json();
}

export async function  getTipoProblemas() {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/tipoProblemas`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    },
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener los tipos de problemas");
  }

  return await response.json();
}

export async function  getJustificaciones() {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/justificaciones`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    },
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener las justificaciones");
  }

  return await response.json();
}