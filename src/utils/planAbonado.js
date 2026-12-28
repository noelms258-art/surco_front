function cantidadValida(valor, producto) {
  const texto = String(valor ?? '').trim();
  if (!texto) return !producto;
  if (!/^(?:[0-9]+(?:[.,][0-9]+)?|[.,][0-9]+)$/.test(texto)) return false;
  return !producto || /[1-9]/.test(texto);
}

export function cantidadProductoValida(valor) {
  return cantidadValida(valor, true);
}

export function validarPlanAbonado(plan) {
  if (!Object.keys(plan).length) throw new Error('Faltan los meses del plan');
  for (const [mes, datos] of Object.entries(plan)) {
    for (const [nombre, valor] of Object.entries(datos.nutrientes)) {
      if (!cantidadValida(valor, false)) {
        throw new Error(mes + ' · ' + nombre + ' debe ser cero o mayor');
      }
    }
    datos.productos.forEach((producto, indice) => {
      if (!cantidadProductoValida(producto.cant)) {
        throw new Error(mes + ' · Producto ' + (indice + 1) + ' requiere una cantidad positiva');
      }
    });
  }
}
