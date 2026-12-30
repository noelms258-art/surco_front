import { StyleSheet } from 'react-native';
import { paleta } from './paleta';

export const graficas = StyleSheet.create({
    titulo: {
        fontSize: 13,
        color: paleta.textoInfo
    },

    contenedor: {
        alignItems: 'center',
        paddingBottom: 10
    },

    cardGrafica: {
        width: '100%',
        backgroundColor: paleta.superficie,
        borderRadius: 18,
        padding: 16,
        borderColor: paleta.linea
    },

    cabecera: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5
    },

    grafica: {
        marginTop: 4,
        width: '100%'
    },

    sinDatos: {
        flex: 1,
        minHeight: 140,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20
    },

    sinDatosTitulo: {
        fontSize: 13,
        color: paleta.textoMedio,
        marginBottom: 6,
        textAlign: 'center'
    },

    sinDatosTexto: {
        fontSize: 11,
        color: paleta.grisCalido,
        textAlign: 'center',
        lineHeight: 16
    }
});
