const picker = {
    width: '100%',
    height: 47,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
};

const propsComunes = {
    placeholderStyle: { color: '#AFA99D' },
    disabledStyle: { backgroundColor: '#F0ECE2', opacity: 0.75 },
    // La lista ocupa espacio en el formulario y desplaza los campos siguientes.
    dropDownDirection: 'BOTTOM',
    dropDownContainerStyle: {
        position: 'relative',
        top: 0,
        backgroundColor: '#FFFFFF',
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 8,
    },
    listMode: 'SCROLLVIEW',
    maxHeight: 250,
    scrollViewProps: {
        nestedScrollEnabled: true,
        keyboardShouldPersistTaps: 'handled',
        showsVerticalScrollIndicator: true,
    },
};

// El evento pasa primero por el selector y después por el formulario.
// No detenemos la propagación para que funcionen la búsqueda y el scroll.
const selectorPorEvento = new WeakMap();

export function selectorProps(setOpen, estiloAdicional) {
    const marcarSelector = event => {
        selectorPorEvento.set(event.nativeEvent, setOpen);
    };
    return {
        ...propsComunes,
        style: estiloAdicional ? [picker, estiloAdicional] : picker,
        containerProps: { onTouchStart: marcarSelector, onMouseDown: marcarSelector },
    };
}

export function cerrarSelectoresFuera(...selectores) {
    const cerrar = event => {
        const tocado = selectorPorEvento.get(event.nativeEvent);
        for (const setOpen of selectores) {
            if (setOpen && setOpen !== tocado) setOpen(false);
        }
    };
    return { onTouchStart: cerrar, onMouseDown: cerrar };
}
