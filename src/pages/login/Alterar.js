import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { api } from '../../services/api';

export default function AlterarSenha({ navigation }) {
  const route = useRoute();
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [loading, setLoading] = useState(false);

  const { usuario_id } = route.params || {};

  const handleChangePassword = async () => {
    if (loading) return;

    if (senha !== confirmar) {
      Alert.alert('Atenção', 'As senhas não coincidem');
      return;
    }

    if (senha.length < 6) {
      Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    if (!usuario_id) {
      Alert.alert('Erro', 'Usuário não identificado');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/usuarios/redefinir-senha', {
          usuario_id: usuario_id,
          nova_senha: senha,
          confirmar_senha: confirmar
      });

      const data = response.data;

      if (response.status !== 200) {
        Alert.alert('Sucesso', 'Senha alterada com sucesso', [
          { text: 'OK', onPress: () => navigation.navigate('Login') }
        ]);
      } else {
        Alert.alert('Erro', data.error || 'Erro ao alterar senha');
      }
    } catch (error) {
      console.error('Erro:', error);
      Alert.alert('Erro', 'Não foi possível conectar ao servidor');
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
            keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
          >
            <View style={styles.card}>
              {/* BOTÃO VOLTAR */}
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                disabled={loading}
              >
                <Text style={styles.backButtonText}>← Voltar</Text>
              </TouchableOpacity>

              <Image source={require('../../../assets/logo1.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.title}>Redefinir senha</Text>
              <Text style={styles.subtitle}>Crie uma nova senha para sua conta</Text>

              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.inputSenha}
                    placeholder="Digite a nova senha"
                    placeholderTextColor="#999"
                    secureTextEntry={!mostrarSenha}
                    value={senha}
                    onChangeText={setSenha}
                    editable={!loading}
                  />
                  <TouchableOpacity 
                    onPress={() => setMostrarSenha(!mostrarSenha)} 
                    disabled={loading}
                  >
                    <Ionicons name={mostrarSenha ? 'eye-off' : 'eye'} size={24} color="#888" />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.inputSenha}
                    placeholder="Confirme a nova senha"
                    placeholderTextColor="#999"
                    secureTextEntry={!mostrarConfirmar}
                    value={confirmar}
                    onChangeText={setConfirmar}
                    editable={!loading}
                  />
                  <TouchableOpacity 
                    onPress={() => setMostrarConfirmar(!mostrarConfirmar)} 
                    disabled={loading}
                  >
                    <Ionicons name={mostrarConfirmar ? 'eye-off' : 'eye'} size={24} color="#888" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity 
                  style={[styles.button, loading && styles.buttonDisabled]} 
                  onPress={handleChangePassword}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.buttonText}>Alterar Senha</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.goBack()} disabled={loading}>
                  <Text style={styles.exitText}>Dica: Use pelo menos 6 caracteres com letras e números.</Text>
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
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backButtonText: {
    color: '#4A90E2',
    fontSize: 16,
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
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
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
    fontSize: 13,
    textAlign: 'center',
  },
});