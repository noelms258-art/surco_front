import { StyleSheet } from 'react-native';
import { paleta } from './paleta';

export const base = StyleSheet.create({
    contenido: {
        paddingTop: 17,
        paddingBottom: 30
    },

    pantallaConMargen: {
        flex: 1,
        backgroundColor: paleta.fondo,
        padding: 16
    },

    flexible: {
        flex: 1
    },

    pantalla: {
        flex: 1,
        backgroundColor: paleta.fondo
    },

    filaCentrada: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    anchoCompleto: {
        width: '100%'
    },

    tarjeta: {
        width: '70%',
        backgroundColor: paleta.superficie,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        alignSelf: 'center',
        marginTop: 10,
        marginBottom: 20
    },

    cabeceraFila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8
    },

    textoSecundario: {
        fontSize: 12,
        color: paleta.secundario
    },

    textoDestacado: {
        fontSize: 13,
        fontWeight: '700',
        color: paleta.texto
    },

    ultimaFila: {
        borderBottomWidth: 0
    },

    textoTabActivo: {
        color: paleta.superficie,
        fontWeight: 'bold'
    },

    textoActivo: {
        color: paleta.superficie,
        fontWeight: '700'
    },

    leyendaElemento: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
    },

    tabActiva: {
        backgroundColor: '#78B77B'
    },

    margenSuperior: {
        marginTop: 8
    },

    cultivosContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 4
    },

    cultivo: {
        backgroundColor: '#E8F3E8',
        borderRadius: 10,
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderWidth: 1,
        borderColor: '#CFE5CF'
    },

    textoCultivo: {
        fontSize: 14,
        color: '#376A43',
        fontWeight: '600'
    }
});
