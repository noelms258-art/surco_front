import { API_URL } from "./api";
import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getIngresosTotales(anioInicio) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/ingresosTotales?anioInicio=${anioInicio}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los ingresos");
  }

  return await response.json();
}

export async function getGastosTotales(anioInicio) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/gastossTotales?anioInicio=${anioInicio}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los gastos");
  }

  return await response.json();
}

export async function getGraficaCampos(anioInicio) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/graficaCampos?anioInicio=${anioInicio}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {
    throw new Error("Error al obtener los grafica campos");
  }

  return data;
}

export async function getDesgloseGastos(codCampo, anioInicio) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/desgloseGastosCampo?codCampo=${codCampo}&anioInicio=${anioInicio}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {

    throw new Error("Error al obtener el desglose de gastos por campo");
  }

  return data;
}

export async function getGraficaCultivos(anioInicio) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/graficaCultivos?anioInicio=${anioInicio}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {
    throw new Error("Error al obtener los grafica cultivos");
  }

  return data;
}

export async function getDesgloseGastosCultivo(codFruta, anioInicio) {
  const token = await AsyncStorage.getItem("token");
  const response = await fetch(`${API_URL}/desgloseGastosCultivo?codFruta=${codFruta}&anioInicio=${anioInicio}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      "Authorization": `Bearer ${token}`
    }
  });

  const data = await response.json();
  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {

    throw new Error("Error al obtener el desglose de gastos por campo");
  }

  return data;
}