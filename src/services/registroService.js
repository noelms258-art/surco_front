import { API_URL } from './api';
import { fetchAuth } from './authService';

export async function getDatosRegistro(apartado) {
    const respuesta = await fetchAuth(`${API_URL}/datos/${apartado}`);
    if (!respuesta.ok) throw new Error('No se pudieron consultar los datos');
    return respuesta.json();
}

export async function crearCuenta(datos) {
    const respuesta = await fetch(API_URL + '/datos/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
    });
    if (!respuesta.ok) {
        const cuerpo = await respuesta.json().catch(() => ({}));
        throw new Error(cuerpo.error || 'No se pudo crear la cuenta');
    }
}

export async function getSistemasRiegoRegistro() {
    const respuesta = await fetch(API_URL + '/datos/sistemasRiego');
    if (!respuesta.ok) throw new Error('No se pudieron cargar los sistemas de riego');
    return respuesta.json();
}
