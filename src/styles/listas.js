import { StyleSheet } from 'react-native';
import { paleta } from './paleta';

export const listas = StyleSheet.create({
    flecha: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: paleta.bordeIcono,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8
    },

    contenidoDatos: {
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 3
    },

    detalleDatos: {
        color: paleta.secundario,
        fontSize: 14,
        lineHeight: 20
    },

    textoTarjeta: {
        color: paleta.textoInfo,
        fontWeight: 'bold'
    },

    agregar: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14
    },

    icono: {
        width: 42,
        height: 42,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: paleta.iconoNuevo,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 9
    },

    textoNuevo: {
        color: paleta.textoNuevo,
        fontSize: 12,
        fontStyle: 'italic',
        fontWeight: '400'
    },

    iconoMenu: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 13
    },

    descripcion: {
        fontSize: 12,
        fontStyle: 'italic',
        color: paleta.secundario,
        lineHeight: 16
    },

    textoMenu: {
        fontSize: 16,
        fontWeight: '700',
        color: paleta.texto
    },

    iconoDatos: {
        backgroundColor: paleta.grisClaro
    },

    pulsado: {
        opacity: 0.7
    },

    iconGastos: {
        backgroundColor: paleta.verdeClaro
    },

    iconReportes: {
        backgroundColor: '#FDF3D6'
    },

    flechaCampo: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: paleta.bordeIcono,
        alignItems: 'center',
        justifyContent: 'center'
    },

    iconCampos: {
        backgroundColor: '#F5EADF'
    },

    textoAccion: {
        fontSize: 16,
        fontWeight: '700',
        color: paleta.texto,
        marginBottom: 1
    },

    buttonDisabled: {
        backgroundColor: '#FAF8F3',
        elevation: 0,
        shadowOpacity: 0,
        marginBottom: 16
    },

    textDisabled: {
        fontSize: 16,
        fontWeight: '700',
        color: '#A0A39B'
    },

    accountCard: {
        width: '92%',
        alignSelf: 'center',
        backgroundColor: '#FBFAF5',
        borderWidth: 1,
        borderColor: paleta.separador,
        borderRadius: 17,
        padding: 15
    },

    userIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: paleta.verdeClaro,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8
    },

    accountDescription: {
        fontSize: 12,
        color: paleta.secundario,
        marginTop: 2
    },

    separadorCuenta: {
        height: 1,
        backgroundColor: paleta.separador,
        marginVertical: 9
    },

    exerciseText: {
        fontSize: 12,
        lineHeight: 18,
        color: paleta.secundario
    },

    derecha: {
        width: 65
    },

    separador: {
        width: 1,
        height: 43,
        backgroundColor: paleta.separador,
        marginHorizontal: 12
    },

    fila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 2
    },

    valor: {
        fontSize: 12,
        fontWeight: '700',
        color: paleta.primario
    },

    textoTarjetaCampo: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        color: paleta.texto
    },

    iconoCampo: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#F5EADF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 13
    },

    botonMenu: {
        width: '92%',
        minHeight: 80,
        alignSelf: 'center',
        backgroundColor: paleta.superficie,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 13,
        paddingVertical: 10,
        marginBottom: 11,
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

    tarjetaCampo: {
        width: '92%',
        minHeight: 77,
        backgroundColor: paleta.superficie,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 13,
        paddingVertical: 10,
        alignSelf: 'center',
        marginBottom: 11,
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
    }
});
