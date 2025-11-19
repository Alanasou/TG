import React, { useState, useEffect } from 'react';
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
  Alert,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';

export default function Cadastro() {
  const navigation = useNavigation();
  const route = useRoute();

  const [nome, setNome] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const tipo = route.params?.tipo || 'pessoa_fisica';

  // Lista pré-definida de categorias para profissionais
  const categoriasDisponiveis = [
    'Banho e Tosa',
    'Passeio',
    'Hospedagem',
    'Creche',
    'Adestramento',
    'Veterinário',
    'Pet Sitter',
    'Taxi Dog'
  ];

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

  // Função para formatar telefone
  const formatTelefone = (text) => {
    const numbers = text.replace(/\D/g, '');
    
    if (numbers.length <= 10) {
      return numbers
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{4})(\d)/, '$1-$2')
        .replace(/(-\d{4})\d+?$/, '$1');
    } else {
      return numbers
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2')
        .replace(/(-\d{4})\d+?$/, '$1');
    }
  };

  // Função para selecionar/deselecionar categorias
  const toggleCategoria = (categoria) => {
    if (categorias.includes(categoria)) {
      setCategorias(categorias.filter(cat => cat !== categoria));
    } else {
      setCategorias([...categorias, categoria]);
    }
  };

  const handleCadastro = async () => {
    if (loading) return;

    // Validações básicas
    if (!nome.trim()) {
      Alert.alert('Atenção', 'Por favor, informe seu nome');
      return;
    }

    if (!cpfCnpj.trim()) {
      Alert.alert('Atenção', 'Por favor, informe CPF ou CNPJ');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Atenção', 'Por favor, informe seu e-mail');
      return;
    }

    if (!senha.trim()) {
      Alert.alert('Atenção', 'Por favor, informe uma senha');
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('Atenção', 'As senhas não coincidem!');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    // Validação específica para profissionais
    if (tipo === 'profissional' && categorias.length === 0) {
      Alert.alert('Atenção', 'Selecione pelo menos uma categoria para o profissional');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://192.168.0.103:3000/api/usuarios/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.trim(),
          cpf_cnpj: cpfCnpj.replace(/\D/g, ''),
          email: email.trim().toLowerCase(),
          telefone: telefone.replace(/\D/g, ''),
          senha: senha,
          tipo: tipo,
          categorias: tipo === 'profissional' ? categorias : null
        }),
      });

      const data = await response.json();

      console.log('Resposta da API:', data);

      if (response.ok) {
        Alert.alert('Sucesso', 'Cadastro realizado com sucesso!');
        navigation.replace('Login', { tipo });
      } else {
        Alert.alert('Erro', data.error || 'Erro ao realizar cadastro');
      }
    } catch (error) {
      console.error('Erro de conexão:', error);
      Alert.alert('Erro', 'Não foi possível conectar ao servidor. Verifique sua internet.');
    } finally {
      setLoading(false);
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
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
            <ScrollView 
              contentContainerStyle={styles.scrollContainer}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.card}>
                <Image
                  source={require('../../../assets/logo1.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />

                <Text style={styles.title}>Cadastro</Text>
                <Text style={styles.subtitle}>
                  {tipo === 'profissional' ? 'Profissional (Pet Sitter)' : 'Pessoa Física'}
                </Text>

                <View style={styles.formContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Nome completo"
                    placeholderTextColor="#999"
                    value={nome}
                    onChangeText={setNome}
                    autoCapitalize="words"
                    editable={!loading}
                  />
                  
                  <TextInput
                    style={styles.input}
                    placeholder="CPF ou CNPJ"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={cpfCnpj}
                    onChangeText={(text) => setCpfCnpj(formatCpfCnpj(text))}
                    maxLength={18}
                    editable={!loading}
                  />
                  
                  <TextInput
                    style={styles.input}
                    placeholder="E-mail"
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    editable={!loading}
                  />
                  
                  <TextInput
                    style={styles.input}
                    placeholder="Telefone"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                    value={telefone}
                    onChangeText={(text) => setTelefone(formatTelefone(text))}
                    maxLength={15}
                    editable={!loading}
                  />
                  
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputWithIcon}
                      placeholder="Senha (mínimo 6 caracteres)"
                      placeholderTextColor="#999"
                      secureTextEntry={!showPassword}
                      value={senha}
                      onChangeText={setSenha}
                      autoCapitalize="none"
                      editable={!loading}
                    />
                    <TouchableOpacity
                      style={styles.iconEye}
                      onPress={() => setShowPassword(!showPassword)}
                      disabled={loading}
                    >
                      <Ionicons
                        name={showPassword ? 'eye' : 'eye-off'}
                        size={22}
                        color="#999"
                      />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <TextInput
                      style={styles.inputWithIcon}
                      placeholder="Confirmar Senha"
                      placeholderTextColor="#999"
                      secureTextEntry={!showConfirmPassword}
                      value={confirmarSenha}
                      onChangeText={setConfirmarSenha}
                      autoCapitalize="none"
                      editable={!loading}
                    />
                    <TouchableOpacity
                      style={styles.iconEye}
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={loading}
                    >
                      <Ionicons
                        name={showConfirmPassword ? 'eye' : 'eye-off'}
                        size={22}
                        color="#999"
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Seção de Categorias - Apenas para Profissionais */}
                  {tipo === 'profissional' && (
                    <View style={styles.categoriasContainer}>
                      <Text style={styles.categoriasTitle}>Selecione suas categorias *</Text>
                      <Text style={styles.categoriasSubtitle}>Escolha os serviços que você oferece</Text>
                      
                      <View style={styles.categoriasGrid}>
                        {categoriasDisponiveis.map((categoria, index) => (
                          <TouchableOpacity
                            key={index}
                            style={[
                              styles.categoriaItem,
                              categorias.includes(categoria) && styles.categoriaItemSelected
                            ]}
                            onPress={() => toggleCategoria(categoria)}
                            disabled={loading}
                          >
                            <Text style={[
                              styles.categoriaText,
                              categorias.includes(categoria) && styles.categoriaTextSelected
                            ]}>
                              {categoria}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                      
                      {categorias.length > 0 && (
                        <Text style={styles.categoriasSelecionadas}>
                          {categorias.length} categoria(s) selecionada(s)
                        </Text>
                      )}
                    </View>
                  )}

                  <TouchableOpacity 
                    style={[styles.cadastroButton, loading && styles.cadastroButtonDisabled]} 
                    onPress={handleCadastro}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Text style={styles.cadastroButtonText}>Cadastrar</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity 
                    onPress={() => navigation.replace('Login', { tipo })}
                    disabled={loading}
                  >
                    <Text style={styles.loginText}>Já tem conta? Faça login</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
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
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginHorizontal: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    maxWidth: 400,
    alignSelf: 'center',
    width: '90%',
  },
  formContainer: {
    width: '100%',
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 25,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#DDD',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  inputContainer: {
    width: '100%',
    position: 'relative',
    marginBottom: 15,
  },
  inputWithIcon: {
    width: '100%',
    height: 50,
    borderColor: '#DDD',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingRight: 50,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  iconEye: {
    position: 'absolute',
    right: 15,
    top: 14,
    padding: 5,
  },
  categoriasContainer: {
    width: '100%',
    marginBottom: 20,
    marginTop: 10,
  },
  categoriasTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 5,
  },
  categoriasSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 15,
  },
  categoriasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoriaItem: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    width: '48%',
    alignItems: 'center',
  },
  categoriaItemSelected: {
    backgroundColor: '#B5E48C',
    borderColor: '#8BC34A',
  },
  categoriaText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  categoriaTextSelected: {
    color: '#333',
    fontWeight: 'bold',
  },
  categoriasSelecionadas: {
    fontSize: 12,
    color: '#4A90E2',
    marginTop: 8,
    fontStyle: 'italic',
  },
  cadastroButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 15,
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  cadastroButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  cadastroButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginText: {
    color: '#4A90E2',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});