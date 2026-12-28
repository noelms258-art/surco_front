import { API_URL } from "./api";
import { fetchAuth } from './authService';


export async function insertTratamiento(tratamientos, codCampo) {
  const response = await fetchAuth(`${API_URL}/tratamientos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      tratamientos: tratamientos,
      campo: codCampo
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error(data.error || "No se pudieron guardar los tratamientos");
  }

  return await response.json();
}

async function consultaOpciones() {
  return async function consultar(ruta) {
    const response = await fetchAuth(`${API_URL}/tratamientos/${ruta}`, {
      headers: { }
    });
    if (!response.ok) throw new Error('No se pudieron cargar las opciones del tratamiento.');
    return response.json();
  };
}

export const guardarFertilizacion = (campo, form) => guardarActuacion('fertilizacion', campo, form);
export const guardarRiego = (campo, form) => guardarActuacion('riego', campo, form);

async function guardarActuacion(tipo, campo, form) {
  const response = await fetchAuth(`${API_URL}/tratamientos/${tipo}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...form, campo })
  });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || 'No se pudo guardar la actuación.');
  return data;
}

export async function getOpcionesFertilizacion(campo) {
  const consultar = await consultaOpciones();
  const [datos, tipos, metodos, materiales, buenasPracticas, tratamientosEstiercol, sistemas] = await Promise.all([
    consultar(`fertilizacion/opciones/${campo}`),
    consultar('catalogos/tiposFertilizacion'),
    consultar('catalogos/metodosAplicacionFertilizacion'),
    consultar('catalogos/materialesFertilizantes'),
    consultar('catalogos/buenasPracticas?ambito=fertilizacion'),
    consultar('catalogos/tratamientosEstiercol'),
    consultar('catalogos/sistemasRiego')
  ]);
  return { ...datos, tipos, metodos, materiales, buenasPracticas, tratamientosEstiercol, sistemas };
}

export async function getOpcionesRiego(campo) {
  const consultar = await consultaOpciones();
  const [datos, sistemas] = await Promise.all([
    consultar(`riego/opciones/${campo}`), consultar('catalogos/sistemasRiego')
  ]);
  return { ...datos, sistemas };
}

export async function getOpcionesFito(campo) {
  const response = await fetchAuth(`${API_URL}/tratamientos/opciones/${campo}`, {
    headers: { }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'No se pudieron cargar las compras');
  return data;
}

export async function getProblemas(tipProblema) {
  const response = await fetchAuth(`${API_URL}/${tipProblema}/problemas`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener los problemas");
  }

  return await response.json();
}

export async function getTipoProblemas() {
  const response = await fetchAuth(`${API_URL}/tipoProblemas`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener los tipos de problemas");
  }

  return await response.json();
}

export async function getJustificaciones() {
  const response = await fetchAuth(`${API_URL}/justificaciones`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al obtener las justificaciones");
  }

  return await response.json();
}

export async function getEficacias() {
  const response = await fetchAuth(`${API_URL}/eficaciaTrat`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  const data = await response.json();

  console.log("RESPUESTA REAL:", data);

  if (!response.ok) {
    throw new Error("Error al obtener las eficacias");
  }

  return data;
}
