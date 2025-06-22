import React, { useState } from 'react';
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
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';

export default function Cadastro() {
  const navigation = useNavigation();
  const route = useRoute();

  // Definindo os estados para os campos do formulário
  const [nome, setNome] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Função de cadastro
  const handleCadastro = async () => {
    // Validação de senhas
    if (senha !== confirmarSenha) {
      alert('As senhas não coincidem!');
      return;
    }

    const tipo = route.params?.tipo || 'pessoa_fisica';

    try {
      const response = await fetch('http://192.168.0.103:3000/usuarios/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          cpf_cnpj: cpfCnpj,
          email,
          telefone,
          senha,
          confirmarSenha,
          tipo,
        }),
      });

      const data = await response.json();

      console.log('Resposta da API:', data);

      if (response.ok) {
        alert('Cadastrado com sucesso!');
        navigation.replace('Login', { tipo });
      } else {
        alert(data.error || 'Erro ao cadastrar');
      }
    } catch (error) {
      console.error('Erro de conexão:', error);
      alert('Erro ao conectar com o servidor');
    }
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

              <Text style={styles.title}>Cadastro</Text>

              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <TextInput
                  style={styles.input}
                  placeholder="Nome"
                  placeholderTextColor="#999"
                  value={nome}
                  onChangeText={setNome}
                />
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
                  placeholder="E-mail"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Telefone"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  value={telefone}
                  onChangeText={setTelefone}
                />

                {/* Campo Senha */}
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.inputWithIcon}
                    placeholder="Senha"
                    placeholderTextColor="#999"
                    secureTextEntry={!showPassword}
                    value={senha}
                    onChangeText={setSenha}
                  />
                  <TouchableOpacity
                    style={styles.iconEye}
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye' : 'eye-off'}
                      size={22}
                      color="#999"
                    />
                  </TouchableOpacity>
                </View>

                {/* Campo Confirmar Senha */}
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.inputWithIcon}
                    placeholder="Confirmar Senha"
                    placeholderTextColor="#999"
                    secureTextEntry={!showConfirmPassword}
                    value={confirmarSenha}
                    onChangeText={setConfirmarSenha}
                  />
                  <TouchableOpacity
                    style={styles.iconEye}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <Ionicons
                      name={showConfirmPassword ? 'eye' : 'eye-off'}
                      size={22}
                      color="#999"
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.loginButton} onPress={handleCadastro}>
                  <Text style={styles.loginButtonText}>Cadastrar</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.replace('Login')}>
                  <Text style={styles.registerText}>Já tem conta? Faça login</Text>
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
  inputContainer: {
    width: '100%',
    position: 'relative',
    marginBottom: 12,
  },
  inputWithIcon: {
    width: '100%',
    height: 45,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingRight: 40, // espaço para ícone
    fontSize: 14,
  },
  iconEye: {
    position: 'absolute',
    right: 10,
    top: 10,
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
  registerText: {
    color: '#4A90E2',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});
