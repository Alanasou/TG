import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ImageBackground, 
  KeyboardAvoidingView, ScrollView, Platform, Keyboard, TouchableWithoutFeedback 
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

export default function EsqueciSenha({ navigation }) {
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [telefone, setTelefone] = useState('');

  const handleEnviarCodigo = () => {
    navigation.replace('Verificacao');
  };

  const handleVoltarLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ImageBackground
          source={require('../../../assets/estampa2.png')}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.card}>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Image source={require('../../../assets/logo1.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.title}>Redefinir Senha</Text>
              <Text style={styles.subtitle}>Informe seu CPF/CNPJ e telefone para redefinir sua senha</Text>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.inputSenha}
                  placeholder="CPF ou CNPJ"
                  placeholderTextColor="#999"
                  value={cpfCnpj}
                  onChangeText={setCpfCnpj}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.inputSenha}
                  placeholder="Telefone"
                  placeholderTextColor="#999"
                  value={telefone}
                  onChangeText={setTelefone}
                  keyboardType="phone-pad"
                />
              </View>

              <TouchableOpacity style={styles.button} onPress={handleEnviarCodigo}>
                <Text style={styles.buttonText}>Enviar Código</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleVoltarLogin}>
                <Text style={styles.exitText}>Voltar para Login</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </ImageBackground>
        <StatusBar style="auto" />
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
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
    height: 480, 
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  scroll: {
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  logo: {
    width: 140,
    height: 140,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 3,
    color: '#1E1E1E',
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 45,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
  inputSenha: {
    flex: 1,
    fontSize: 14,
  },
  button: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  exitText: {
    color: '#808080',
    fontSize: 14,
    marginTop: 20,
  },
});
