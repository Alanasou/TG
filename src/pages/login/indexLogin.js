import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, ImageBackground, TouchableOpacity } from 'react-native';
import { BackHandler } from 'react-native';
import { useNavigation } from "@react-navigation/native";

export default function IndexLogin() {
    const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../../assets/estampa2.png')}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.card}>
          <Image
            source={require('../../../assets/logo1.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.title}>Escolha seu perfil</Text>

          <TouchableOpacity 
            style={styles.buttonPessoaFisica}
            onPress={() => navigation.replace('Cadastro', { tipo: 'pessoa_fisica' })}
          >
            <Text style={styles.buttonText}>Pessoa Física</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.buttonProfissional}
            onPress={() => navigation.replace('Cadastro', { tipo: 'profissional' })}
          >
            <Text style={styles.buttonTextProfissional}>Profissional</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => BackHandler.exitApp()}>
            <Text style={styles.exitText}>Sair</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '80%',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  logo: {
    width: 140,
    height: 140,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#1E1E1E',
  },
  buttonPessoaFisica: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginVertical: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonProfissional: {
    backgroundColor: '#B5E48C',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginVertical: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  buttonTextProfissional: {
    color: '#333',
    fontSize: 16,
  },
  exitText: {
    color: '#4A90E2',
    marginTop: 20,
    textDecorationLine: 'underline',
    fontSize: 14,
  },
});