import { StyleSheet } from 'react-native';
import { paleta } from './paleta';

export const planAbonado = StyleSheet.create({
    tabs: {
        flexDirection: 'row',
        alignSelf: 'center',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#d8d8d8',
        borderRadius: 4,
        overflow: 'hidden'
    },

    tab: {
        width: 105,
        paddingVertical: 5,
        alignItems: 'center',
        backgroundColor: paleta.superficie
    },

    textoTab: {
        color: '#999',
        fontSize: 12
    },

    contenido: {
        marginTop: 0
    },

    accordion: {
        backgroundColor: paleta.superficie,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#D5D5D5',
        marginBottom: 6,
        overflow: 'hidden',
        elevation: 1
    },

    accordionHeader: {
        minHeight: 43,
        paddingVertical: 8,
        paddingHorizontal: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: paleta.superficie
    },

    accordionBody: {
        paddingHorizontal: 10,
        paddingTop: 4,
        paddingBottom: 10,
        borderTopWidth: 1,
        borderTopColor: '#EEEEEE'
    },

    tituloMes: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#276A37'
    },

    iconoAccordion: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#4E9A58',
        minWidth: 23,
        height: 23,
        textAlign: 'center',
        textAlignVertical: 'center',
        backgroundColor: '#E8F5E9',
        borderRadius: 12
    },

    texto: {
        fontSize: 12,
        color: '#333333',
        fontWeight: '600',
        marginBottom: 0
    },

    card: {
        width: '100%',
        backgroundColor: paleta.superficie,
        paddingVertical: 7,
        paddingHorizontal: 4,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E5',
        alignSelf: 'center',
        marginTop: 0,
        marginBottom: 2
    },

    addButton: {
        backgroundColor: '#4E7D4E',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignSelf: 'center',
        marginTop: 10
    },

    addButtonText: {
        color: paleta.blanco,
        fontWeight: 'bold'
    },

    button: {
        width: '100%',
        backgroundColor: '#DDF0DF',
        paddingVertical: 10,
        borderRadius: 5,
        alignItems: 'center',
        alignSelf: 'center',
        marginTop: 10,
        marginBottom: 20
    },

    textButton: {
        color: '#17652B',
        fontSize: 13,
        fontWeight: 'bold'
    },

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.35)',
        justifyContent: 'center',
        padding: 20
    },

    modalContent: {
        backgroundColor: paleta.blanco,
        borderRadius: 14,
        padding: 20
    },

    modalTitulo: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center'
    },

    label: {
        fontWeight: '600',
        marginBottom: 8,
        color: paleta.textoOscuro
    },

    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 20
    },

    fila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    inputPequeno: {
        width: 55,
        height: 30,
        borderWidth: 1,
        borderColor: '#d0d0d0',
        borderRadius: 14,
        backgroundColor: paleta.blanco,
        textAlign: 'center',
        color: paleta.negro,
        fontSize: 18,
        textAlignVertical: 'center',
        paddingVertical: 0
    },

    campoModal: {
        zIndex: 1
    }
});
