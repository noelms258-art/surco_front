import { StyleSheet } from 'react-native';
import { paleta } from './paleta';

export const formularios = StyleSheet.create({
    etiquetaCampo: {
        fontSize: 15,
        color: paleta.primario,
        fontWeight: '700'
    },

    textoGuardar: {
        color: paleta.primario,
        fontWeight: '700',
        fontSize: 15
    },

    guardar: {
        width: '100%',
        height: 49,
        backgroundColor: paleta.accion,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 11
    },

    cancelar: {
        height: 55,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5
    },

    textoCancelar: {
        fontSize: 15,
        fontWeight: '600',
        color: paleta.secundario
    },

    textoInfo: {
        fontSize: 13,
        color: paleta.textoInfo
    },

    entrada: {
        backgroundColor: paleta.blanco,
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: paleta.bordeEntrada,
        alignItems: 'center'
    },

    campo: {
        flex: 1,
        marginBottom: 15
    },

    dobleFila: {
        flexDirection: 'row',
        gap: 11
    },

    etiqueta: {
        fontSize: 16,
        marginBottom: 5,
        color: paleta.textoOscuro,
        fontWeight: '500'
    },

    separador: {
        height: 1,
        backgroundColor: paleta.separador,
        marginTop: 15,
        marginBottom: 12
    },

    iconoAyuda: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: paleta.ayuda,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 4
    },

    cerrarAyuda: {
        fontSize: 16,
        color: paleta.ayuda
    },

    fondoModal: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        padding: 20
    },

    error: {
        borderColor: paleta.error,
        borderWidth: 2,
        backgroundColor: paleta.fondoError
    },

    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: 10
    },

    totalValue: {
        fontSize: 20,
        fontWeight: '700',
        color: paleta.primario
    },

    picker: {
        width: '100%',
        height: 47,
        backgroundColor: paleta.superficie,
        borderWidth: 1,
        borderColor: paleta.bordeEntrada,
        borderRadius: 8,
        paddingHorizontal: 12
    },

    inputContainer: {
        height: 47,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: paleta.blanco,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: paleta.bordeEntrada,
        paddingHorizontal: 12
    },

    inputCantidad: {
        flex: 1,
        height: 47
    },

    unidad: {
        color: paleta.secundario,
        fontWeight: '500',
        marginLeft: 8
    },

    fechaTexto: {
        color: paleta.texto,
        fontSize: 15
    },

    fechaPlaceholder: {
        color: paleta.secundario,
        fontSize: 15
    },

    iconoInfo: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: paleta.primario,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 4
    },

    infoText: {
        color: paleta.primario,
        fontWeight: '700'
    },

    modalInfo: {
        backgroundColor: paleta.crema,
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: paleta.primario
    },

    cerrarInfo: {
        fontSize: 16,
        color: paleta.primario
    },

    modalAyuda: {
        backgroundColor: paleta.crema,
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: paleta.ayuda
    },

    passwordContainer: {
        position: 'relative',
        width: '100%'
    },

    eyeButton: {
        position: 'absolute',
        right: 12,
        top: 0,
        bottom: 14,
        justifyContent: 'center',
        alignItems: 'center'
    },

    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center'
    },

    espacioInferior: {
        marginBottom: 15
    },

    tarjetaFormulario: {
        backgroundColor: paleta.superficie,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingTop: 17,
        paddingBottom: 16,
        borderWidth: 1,
        borderColor: paleta.borde,
        elevation: 2,
        shadowColor: paleta.negro,
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.05,
        shadowRadius: 4
    },

    margenDerecho: {
        marginRight: 10
    }
});
