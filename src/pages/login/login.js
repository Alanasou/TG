import React, { useEffect } from 'react';
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  BackHandler,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import { ToastAndroid } from 'react-native';

export default function Login() {
  const navigation = useNavigation();
  const route = useRoute();
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [senha, setSenha] = useState('');
  const tipo = route.params?.tipo || 'pessoa_fisica';

  useEffect(() => {
    const backAction = () => {
      navigation.replace('IndexLogin');
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, []);

  const handleLogin = async () => {
    console.log({ cpfCnpj, senha, tipo });
  const tipo = route.params?.tipo || 'pessoa_fisica';

  const response = await fetch('http://192.168.0.103:3000/usuarios/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cpf_cnpj,
      senha,
      tipo
    }),
  });

  const data = await response.json();
  if (response.ok) {
    alert('Login realizado!');
  } else {
    alert(data.error || 'Erro no login');
  }

  ToastAndroid.show('Login realizado com sucesso', ToastAndroid.SHORT);
};

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <ImageBackground
          source={require('../../../assets/estampa2.png')}
          style={styles.background}
          resizeMode="cover"
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardAvoiding}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
          >
            <View style={styles.card}>
              <Image
                source={require('../../../assets/logo1.png')}
                style={styles.logo}
                resizeMode="contain"
              />

              <Text style={styles.title}>Login</Text>

              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <TextInput
                  style={styles.input}
                  placeholder="CPF ou CNPJ"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                  value={cpfCnpj}
                  onChangeText={setCpfCnpj}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Senha"
                  placeholderTextColor="#999"
                  secureTextEntry
                  value={senha}
                  onChangeText={setSenha}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Telefone"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                />

                <TouchableOpacity onPress={() => navigation.replace('Esqueceu')}>
                  <Text style={styles.forgotPassword}>Esqueceu a senha?</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                  <Text style={styles.loginButtonText}>Entrar</Text>
                </TouchableOpacity>

                <Text style={styles.or}>───────────  ou  ───────────</Text>

                <TouchableOpacity style={styles.googleButton}>
                  <Text style={styles.googleButtonText}>Entrar com o Google</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.replace('Cadastro')}>
                  <Text style={styles.registerText}>Ainda não tem conta? Clique Aqui</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </ImageBackground>
        <StatusBar style="auto" />
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  keyboardAvoiding: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '85%',
    maxHeight: '85%',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
    elevation: 5,
  },
  scroll: {
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 10,
  },
  input: {
    width: '100%',
    height: 45,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    fontSize: 14,
  },
  forgotPassword: {
    color: '#4A90E2',
    fontSize: 14,
    alignSelf: 'flex-end',
    marginBottom: 15,
    textDecorationLine: 'underline',
  },
  loginButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  or: {
    fontSize: 14,
    color: '#888',
    marginVertical: 10,
  },
  googleButton: {
    backgroundColor: '#B5E48C',
    borderRadius: 10,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  googleButtonText: {
    color: '#333',
    fontSize: 16,
  },
  registerText: {
    color: '#4A90E2',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
