import { StyleSheet } from 'react-native';
import { paleta } from './paleta';

export const reportes = StyleSheet.create({
    cards: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14,
        padding: 10
    },

    card: {
        width: '48%',
        backgroundColor: 'white',
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: paleta.linea
    },

    cardTitle: {
        color: '#99998f',
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 1.2
    },

    cardValue: {
        fontSize: 34,
        fontWeight: '800',
        marginVertical: 8,
        color: '#25262b'
    },

    textoResultado: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#25302A'
    },

    sectionTitle: {
        marginHorizontal: 16,
        marginTop: 12,
        marginBottom: 12,
        color: '#346b3a',
        fontWeight: '800',
        letterSpacing: 1
    },

    graficaResumen: {
        marginTop: 4,
        width: '110%',
        alignSelf: 'center'
    },

    tarjetaResumen: {
        width: '90%',
        backgroundColor: 'white',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: paleta.linea
    },

    etiquetaAmarilla: {
        alignSelf: 'flex-start',
        backgroundColor: '#FFF200',
        borderRadius: 5,
        paddingHorizontal: 7,
        paddingVertical: 3,
        marginTop: 6
    },

    etiquetaClara: {
        alignSelf: 'flex-start',
        backgroundColor: '#f2eeaa',
        borderRadius: 5,
        paddingHorizontal: 7,
        paddingVertical: 3,
        marginTop: 6
    },

    tagText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#596000'
    },

    etiquetaVerde: {
        alignSelf: 'flex-start',
        backgroundColor: '#b0ceac',
        borderRadius: 5,
        paddingHorizontal: 7,
        paddingVertical: 3,
        marginTop: 6
    },

    contenido: {
        padding: 12,
        paddingBottom: 40
    },

    contenedorDesglose: {
        width: '100%',
        paddingBottom: 10
    },

    tabs: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 16
    },

    tab: {
        height: 48,
        borderRadius: 14,
        backgroundColor: paleta.superficie,
        borderWidth: 1,
        borderColor: '#DDD8CE',
        justifyContent: 'center',
        alignItems: 'center'
    },

    tabActivo: {
        backgroundColor: paleta.verde,
        borderColor: paleta.verde
    },

    textoTab: {
        fontSize: 13,
        width: '100%',
        textAlign: 'center',
        color: '#928D82'
    },

    cardGrafica: {
        backgroundColor: paleta.superficie,
        borderRadius: 22,
        padding: 16,
        minHeight: 210,
        marginBottom: 28
    },

    tituloGrafica: {
        fontSize: 13,
        fontStyle: 'italic',
        color: '#928D82'
    },

    cabeceraDetalle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14
    },

    tituloDetalle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: paleta.verde
    },

    textoEntrar: {
        fontSize: 12,
        fontStyle: 'italic',
        color: '#C18A4E'
    },

    tarjetaDetalle: {
        minHeight: 82,
        backgroundColor: paleta.superficie,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 12
    },

    iconoDetalle: {
        width: 48,
        height: 48,
        borderRadius: 13,
        backgroundColor: '#E3F0E1',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14
    },

    descripcionDetalle: {
        fontSize: 13,
        color: paleta.grisCalido,
        marginTop: 3
    },

    datosDetalle: {
        alignItems: 'flex-end',
        marginRight: 12
    },

    margenDetalle: {
        fontSize: 12,
        color: paleta.grisCalido,
        marginTop: 3
    },

    cabeceraCentrada: {
        alignItems: 'center',
        paddingBottom: 10
    }
});
