import { API_URL } from "./api";
import { fetchAuth } from './authService';

export async function insertGastosAgricolas(productos) {
  const response = await fetchAuth(`${API_URL}/insert/gastosProd`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gastosAgricolas: productos
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al insertar gastos");
  }

  return await response.json();
}


export async function getTipGastos(clase) {
  const response = await fetchAuth(`${API_URL}/${clase}/claseGasto`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los gastos opeativos");
  }

  return await response.json();
}

export async function getGastosClase(clase) {
  const response = await fetchAuth(`${API_URL}/${clase}/gastos`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  });

  if (!response.ok) {
    throw new Error("Error al obtener los gastos opeativos");
  }

  return await response.json();
}

export async function insertGastos(gastos) {
  console.log(gastos)
  const response = await fetchAuth(`${API_URL}/insert/gastos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      gastos: gastos
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al insertar gastos");
  }

  return await response.json();
}