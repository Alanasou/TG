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
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Login() {
  const navigation = useNavigation();
  const route = useRoute();
  const [cpf_cnpj, setCpfCnpj] = useState(''); 
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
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
    if (loading) return;
    
    console.log({ cpf_cnpj, senha, tipo });

    // Validações básicas
    if (!cpf_cnpj.trim()) {
      ToastAndroid.show('Por favor, informe o CPF/CNPJ', ToastAndroid.SHORT);
      return;
    }

    if (!senha.trim()) {
      ToastAndroid.show('Por favor, informe a senha', ToastAndroid.SHORT);
      return;
    }

    setLoading(true);

    try {
      console.log('Fazendo requisição para o backend...');
      
      const response = await fetch('http://192.168.0.103:3000/api/usuarios/login', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          cpf_cnpj: cpf_cnpj.replace(/\D/g, ''),
          senha: senha,
          tipo: tipo
        }),
      });

      console.log('Status da resposta:', response.status);
      console.log('Headers:', response.headers);

      // Verificar o tipo de conteúdo da resposta
      const contentType = response.headers.get('content-type');
      console.log('Content-Type:', contentType);

      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        console.log('Resposta não-JSON:', textResponse.substring(0, 200));
        throw new Error('O servidor retornou uma resposta inválida');
      }

      const data = await response.json();
      console.log('Resposta JSON:', data);
      
      if (response.ok) {
        ToastAndroid.show('Login realizado com sucesso', ToastAndroid.SHORT);
        
        // SALVAR USUÁRIO NO ASYNC STORAGE
        await AsyncStorage.setItem('usuario', JSON.stringify(data.usuario));
        console.log('Usuário salvo no AsyncStorage:', data.usuario);
        
        navigation.replace('TabRoutes');
      } else {
        ToastAndroid.show(data.error || 'Erro no login', ToastAndroid.SHORT);
      }

    } catch (error) {
      console.log('Erro completo na requisição:', error);
      
      if (error.message.includes('JSON Parse error')) {
        ToastAndroid.show('Erro no servidor. Tente novamente.', ToastAndroid.SHORT);
      } else if (error.message.includes('Network request failed')) {
        ToastAndroid.show('Erro de conexão. Verifique sua internet.', ToastAndroid.SHORT);
      } else {
        ToastAndroid.show('Erro: ' + error.message, ToastAndroid.SHORT);
      }
    } finally {
      setLoading(false);
    }
  };

  // Função para formatar CPF/CNPJ
  const formatCpfCnpj = (text) => {
    const numbers = text.replace(/\D/g, '');
    
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
      return numbers
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
    }
  };

  const handleCpfCnpjChange = (text) => {
    const formatted = formatCpfCnpj(text);
    setCpfCnpj(formatted);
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
                  value={cpf_cnpj}
                  onChangeText={handleCpfCnpjChange}
                  maxLength={18}
                  editable={!loading}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Senha"
                  placeholderTextColor="#999"
                  secureTextEntry
                  value={senha}
                  onChangeText={setSenha}
                  editable={!loading}
                />
                

                <TouchableOpacity onPress={() => !loading && navigation.replace('Esqueceu')}>
                  <Text style={styles.forgotPassword}>Esqueceu a senha?</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.loginButton, loading && styles.loginButtonDisabled]} 
                  onPress={handleLogin}
                  disabled={loading}
                >
                  <Text style={styles.loginButtonText}>
                    {loading ? 'Carregando...' : 'Entrar'}
                  </Text>
                </TouchableOpacity>

                <Text style={styles.or}>───────────  ou  ───────────</Text>

                <TouchableOpacity style={styles.googleButton} disabled={loading}>
                  <Text style={styles.googleButtonText}>Entrar com o Google</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => !loading && navigation.replace('Cadastro')}>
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
  loginButtonDisabled: {
    backgroundColor: '#cccccc',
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
    backgroundColor: '#b5e48cff',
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