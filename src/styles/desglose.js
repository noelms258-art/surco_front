import { StyleSheet } from 'react-native';
import { paleta } from './paleta';

export const desglose = StyleSheet.create({
    leyenda: {
        flexDirection: 'row',
        gap: 10
    },

    cuadroLeyenda: {
        width: 9,
        height: 9,
        borderRadius: 2
    },

    textoLeyenda: {
        fontSize: 10,
        color: paleta.grisOscuro
    },

    pieGrafica: {
        marginTop: 4,
        fontSize: 12,
        fontStyle: 'italic',
        color: paleta.grisCalido
    },

    cardGrafica: {
        width: '100%',
        backgroundColor: paleta.superficie,
        borderRadius: 18,
        padding: 16,
        borderColor: paleta.linea
    },

    titulo: {
        fontSize: 13,
        color: paleta.textoInfo,
        fontWeight: '600',
        marginBottom: 5
    },

    descripcion: {
        fontSize: 10,
        color: paleta.grisCalido
    },

    grafica: {
        height: 260,
        width: '100%',
        position: 'relative',
        marginTop: 10
    },

    centro: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center'
    },

    total: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#222',
        maxWidth: '50%',
        textAlign: 'center'
    },

    subtitulo: {
        fontSize: 11,
        color: paleta.grisCalido,
        marginTop: 4
    },

    sinDatos: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center'
    },

    sinDatosTexto: {
        fontSize: 12,
        color: paleta.grisCalido
    }
});
