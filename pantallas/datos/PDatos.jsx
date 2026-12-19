import { base } from '../../src/styles/base';
import { listas } from '../../src/styles/listas';
import { paleta } from '../../src/styles/paleta';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { MaterialIcons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';


export default function PDatos({ navigation }) {

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}>

            <Pressable
                style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed
                ]}
                onPress={() => navigation.navigate("Reportes ecónomicos")}>

                <View style={[styles.iconContainer, styles.iconDatos]}>
                    <Feather
                        name="user"
                        size={25}
                        color={paleta.lavanda} />
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.textButton}>
                        Usuario
                    </Text>
                </View>

                <View style={styles.arrow}>
                    <MaterialIcons
                        name="chevron-right"
                        size={20}
                        color={paleta.gris} />
                </View>

            </Pressable>

            <Pressable
                style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed
                ]}
                onPress={() => navigation.navigate("Datos explotaciones")}>

                <View style={[styles.iconContainer, styles.iconDatos]}>
                    <MaterialCommunityIcons
                        name="sprout-outline"
                        size={25}
                        color={paleta.lavanda} />
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.textButton}>
                        Explotaciones
                    </Text>
                </View>

                <View style={styles.arrow}>
                    <MaterialIcons
                        name="chevron-right"
                        size={20}
                        color={paleta.gris} />
                </View>
            </Pressable>

            <Pressable
                style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed
                ]}
                onPress={() => navigation.navigate("Cuaderno de campo")}>

                <View style={[styles.iconContainer, styles.iconDatos]}>
                    <MaterialCommunityIcons
                        name="tractor-variant"
                        size={25}
                        color={paleta.lavanda} />
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.textButton}>
                        Activos
                    </Text>
                </View>

                <View style={styles.arrow}>
                    <MaterialIcons
                        name="chevron-right"
                        size={20}
                        color={paleta.gris} />
                </View>
            </Pressable>

            <Pressable
                style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed
                ]}
                onPress={() => navigation.navigate("Cuaderno de campo")}>

                <View style={[styles.iconContainer, styles.iconDatos]}>
                    <Feather
                        name="users"
                        size={25}
                        color={paleta.lavanda} />
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.textButton}>
                        Terceros
                    </Text>
                </View>

                <View style={styles.arrow}>
                    <MaterialIcons
                        name="chevron-right"
                        size={20}
                        color={paleta.gris} />
                </View>
            </Pressable>
        </ScrollView>
    );
}


const styles = StyleSheet.create({
    container: base.pantalla,
    content: base.contenido,
    button: listas.botonMenu,
    buttonPressed: listas.pulsado,
    iconContainer: listas.iconoMenu,
    iconDatos: listas.iconoDatos,
    textContainer: base.flexible,
    textButton: listas.textoMenu,
    arrow: listas.flecha,

});