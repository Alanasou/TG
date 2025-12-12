import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ImageBackground, 
  KeyboardAvoidingView, ScrollView, Platform, Keyboard, TouchableWithoutFeedback,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { api } from '../../services/api';

export default function EsqueciSenha({ navigation }) {
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [telefone, setTelefone] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleEnviarCodigo = async () => {
    if (loading) return;

    if (!cpfCnpj.trim()) {
      Alert.alert('Atenção', 'Por favor, informe seu CPF/CNPJ');
      return;
    }

    if (!telefone.trim()) {
      Alert.alert('Atenção', 'Por favor, informe seu telefone');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/usuarios/esqueci-senha', {
          cpf_cnpj: cpfCnpj.replace(/\D/g, ''),
          telefone: telefone.replace(/\D/g, '')
      });

      const data = response.data;

      if (response.status !== 200) {
        Alert.alert('Sucesso', 'Código enviado para seu telefone');
        // Navegar para tela de verificação passando o usuario_id
        navigation.navigate('Verificacao', { 
          usuario_id: data.usuario_id,
          telefone: telefone,
          codigo: data.codigo
        });
      } else {
        Alert.alert('Erro', data.error || 'Erro ao enviar código');
      }
    } catch (error) {
      console.error('Erro:', error);
      Alert.alert('Erro', 'Não foi possível conectar ao servidor');
    } finally {
      setLoading(false);
    }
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
              <Text style={styles.subtitle}>Informe seu CPF/CNPJ e telefone para receber o código de verificação</Text>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.inputSenha}
                  placeholder="CPF ou CNPJ"
                  placeholderTextColor="#999"
                  value={cpfCnpj}
                  onChangeText={(text) => setCpfCnpj(formatCpfCnpj(text))}
                  keyboardType="numeric"
                  maxLength={18}
                  editable={!loading}
                />
              </View>

              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.inputSenha}
                  placeholder="Telefone"
                  placeholderTextColor="#999"
                  value={telefone}
                  onChangeText={(text) => setTelefone(formatTelefone(text))}
                  keyboardType="phone-pad"
                  maxLength={15}
                  editable={!loading}
                />
              </View>

              <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleEnviarCodigo}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>Enviar Código</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={handleVoltarLogin} disabled={loading}>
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
    minHeight: 500,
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
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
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
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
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