export const clavePendientes = campo => 'surco:fertilizacion:v1:' + campo;
export const nuevaSolicitud = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);

export function comprasDisponibles(compras, pendientes, indice) {
    const reservado = new Map();
    pendientes.forEach(({ form }, i) => {
        if (i === indice) return;
        form.productos.forEach(({ codGasto, cantidad }) => {
            reservado.set(String(codGasto), (reservado.get(String(codGasto)) || 0) + Math.round(valor(cantidad) * 10000));
        });
    });
    return compras.map(c => ({
        ...c,
        disponible: (Math.round(Number(c.disponible) * 10000) - (reservado.get(String(c.codGasto)) || 0)) / 10000
    })).filter(c => c.disponible > 0);
}

export const verde = form => form.practicas.includes('20');
export const conAgua = form => ['5', '6'].includes(form.metodo) || form.regadio;
export const estiercol = id => ['1','2','3','4','5','6','7','8','10'].includes(id);
export const residuo = id => ['18','19','20','21','22','23'].includes(id);
export const proveedor = id => estiercol(id) || residuo(id) || id === '13';
export const unidad = texto => ({ kilos: 'kg', litros: 'L' }[texto?.trim().toLowerCase()] || texto);
export const valor = x => Number(String(x).replace(',', '.'));
const existe = (lista, campo, id) => lista.some(x => String(x[campo]) === id);
const valido = (x, n) => /^\d+([.,]\d+)?$/.test(x) && Number.isFinite(valor(x))
    && (String(x).split(/[.,]/)[1]?.length || 0) <= n;

export function superficie(areas) {
    return Object.values(areas).reduce((s, x) => s + (valido(x, 4) ? Math.round(valor(x)*10000) : 0), 0)/10000;
}

export function dosis(cantidad, total, ud) {
    if (!total || !valor(cantidad) || !ud) return '';
    const n = valor(cantidad) / total;
    return String(+n.toFixed(4)).replace('.', ',') + ' ' + unidad(ud) + '/ha';
}

export function validarProducto(item, datos, otros) {
    const compra = datos.compras.find(c => c.codGasto === item.codGasto);
    if (!compra) return 'Elige una compra con existencias.';
    if (otros.some(x => x.codGasto === item.codGasto)) return 'Esta compra ya está añadida. Edita su cantidad.';
    if (!existe(datos.materiales, 'codMaterialFertilizante', item.material)) return 'Selecciona el material fertilizante.';
    if (!valido(item.cantidad, 4) || valor(item.cantidad) <= 0) return 'Introduce una cantidad positiva con hasta cuatro decimales.';
    if (valor(item.cantidad) > Number(compra.disponible)) return 'La cantidad supera las existencias de esta compra.';
    if (proveedor(item.material) && (!item.empresa?.trim() || !item.identificador?.trim()))
        return 'Indica la empresa suministradora y su identificación.';
    if (item.material === '22' && item.documento == null) return 'Indica si tienes el documento de aplicación de lodos.';
    return '';
}

export function datosAgua({ sistema, agua, unidad, nitrico, fosforo }) {
    return { sistema, agua, unidad, nitrico, fosforo };
}

export function validarCampo(form, datos) {
    if (form.fin < form.inicio) return 'La fecha final es anterior al inicio.';
    if (!Object.keys(form.areas).length) return 'Selecciona los cultivos afectados.';
    for (const [id, ha] of Object.entries(form.areas)) {
        if (!existe(datos.cultivos, 'codigo', id) || !valido(ha, 4) || valor(ha) <= 0)
            return 'Revisa las hectáreas de cada cultivo. Se admiten cuatro decimales.';
    }
    if (!(Number(datos.superficie) >= superficie(form.areas))) return 'Revisa la superficie disponible del campo.';
    return '';
}

export function validar(form, datos) {
    const aviso = validarCampo(form, datos);
    if (aviso) return aviso;
    if (form.gestion == null || form.declara == null) return 'Responde las dos preguntas sobre gestión y buenas prácticas.';
    if (form.declara && (!form.practicas.length || form.practicas.some(id => !existe(datos.buenasPracticas, 'codBuenaPractica', id))))
        return 'Revisa las buenas prácticas seleccionadas.';
    if (verde(form)) return '';
    if (!existe(datos.tipos, 'codTipoFertilizacion', form.tipo) || !existe(datos.metodos, 'codMetodoAplicacion', form.metodo))
        return 'Elige el tipo de fertilización y el método de aplicación.';
    if (conAgua(form)) {
        if (!existe(datos.sistemas, 'codSistemaRiego', form.sistema) || !valido(form.agua,3) || valor(form.agua) <= 0)
            return 'Indica el sistema de riego y un volumen positivo con hasta tres decimales.';
        if (![form.nitrico, form.fosforo].every(x => valido(x, 6))) return 'Revisa las dos concentraciones del agua en mg/L.';
    }
    if (!form.productos.length) return 'Añade al menos un fertilizante.';
    for (const [i, item] of form.productos.entries()) {
        const error = validarProducto(item, datos, form.productos.slice(0, i));
        if (error) return 'Producto ' + (i + 1) + '. ' + error;
    }
    return '';
}
