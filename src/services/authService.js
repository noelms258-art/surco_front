import { API_URL } from "./api";
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as SecureStore from 'expo-secure-store';

const clave = 'surco.refresh';
let sesion;
let alCerrar;

export function observarCierre(callback) {
  alCerrar = callback;
  return () => { alCerrar = undefined; };
}

function enviarRefresh(ruta, refresh) {
  return fetch(API_URL + '/auth/' + ruta, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + refresh }
  });
}

async function limpiar(actual) {
  if (actual !== sesion) return;
  await SecureStore.deleteItemAsync(clave);
  sesion = undefined;
  alCerrar?.();
}

export async function cerrarSesion() {
  const actual = sesion;
  if (!actual) return;
  await limpiar(actual);
  const respuesta = await enviarRefresh('logout', actual.refresh);
  if (!respuesta.ok && ![401, 422].includes(respuesta.status)) {
    throw new Error('No se pudo revocar la sesión');
  }
}

async function renovar(actual) {
  const respuesta = await enviarRefresh('refresh', actual.refresh);
  if ([401, 422].includes(respuesta.status)) {
    await limpiar(actual);
    return false;
  }
  if (!respuesta.ok) throw new Error('No se pudo renovar la sesión');
  const { token } = await respuesta.json();
  if (!token) throw new Error('Falta el token de acceso');
  actual.token = token;
  return actual === sesion;
}

export async function restaurarSesion() {
  await AsyncStorage.removeItem('token');
  const refresh = await SecureStore.getItemAsync(clave);
  if (!refresh) return false;
  sesion = { refresh };
  return renovar(sesion);
}

export async function fetchAuth(url, opciones = {}) {
  const actual = sesion;
  if (!actual?.token) throw new Error('Inicia sesión');
  const enviar = token => fetch(url, {
    ...opciones,
    headers: { ...opciones.headers, Authorization: 'Bearer ' + token }
  });
  const anterior = actual.token;
  const respuesta = await enviar(anterior);
  if (respuesta.status !== 401 || actual !== sesion) return respuesta;
  if (anterior === actual.token) {
    actual.renovacion ??= renovar(actual).finally(() => { actual.renovacion = null; });
    await actual.renovacion;
  }
  return actual === sesion ? enviar(actual.token) : respuesta;
}

export async function getAuth(txtEmail, txtPass) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: txtEmail.toLowerCase(),
      password: txtPass
    })
  });

  if (!response.ok) {
    const data = await response.json();

    console.log("RESPUESTA REAL:", data);
    throw new Error("Error al autorizarse");
  }

  const final = await response.json();
  if (!final.token || !final.refresh_token) throw new Error('Sesión incompleta');
  await SecureStore.setItemAsync(clave, final.refresh_token);
  sesion = { token: final.token, refresh: final.refresh_token };
  return final.usuario;
}
