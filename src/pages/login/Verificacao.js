import React, { useState, useRef } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ImageBackground,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRoute } from '@react-navigation/native';
import { api } from '../../services/api';

export default function Verificacao({ navigation }) {
  const route = useRoute();
  const [codigo, setCodigo] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  const { usuario_id, telefone, codigo: codigoDev } = route.params || {};

  const handleChange = (value, index) => {
    const newCodigo = [...codigo];
    newCodigo[index] = value;

    setCodigo(newCodigo);

    if (value && index < 3) {
      inputs[index + 1].current.focus();
    }

    // Auto-submit quando preencher todos os campos
    if (newCodigo.every(digit => digit !== '') && index === 3) {
      handleVerificar();
    }
  };

  const handleVerificar = async () => {
    if (loading) return;

    const codigoFinal = codigo.join('');
    if (codigoFinal.length !== 4) {
      Alert.alert('Atenção', 'Digite os 4 dígitos do código');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/usuarios/verificar-codigo', {
          usuario_id: usuario_id,
          codigo: codigoFinal
      });

      const data = response.data;

      if (response.status !== 200) {
        Alert.alert('Sucesso', 'Código verificado com sucesso');
        navigation.navigate('AlterarSenha', { usuario_id: usuario_id });
      } else {
        Alert.alert('Erro', data.error || 'Código inválido');
        // Limpar campos em caso de erro
        setCodigo(['', '', '', '']);
        inputs[0].current.focus();
      }
    } catch (error) {
      console.error('Erro:', error);
      Alert.alert('Erro', 'Não foi possível verificar o código');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground source={require('../../../assets/estampa2.png')} style={styles.background} resizeMode="cover">
        <View style={styles.card}>
          {/* BOTÃO VOLTAR*/}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Voltar</Text>
          </TouchableOpacity>

          <Image source={require('../../../assets/logo1.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title}>Código de Verificação</Text>
          <Text style={styles.subtitle}>
            Enviamos um código de verificação para: {telefone}
            {codigoDev && `\n(Código: ${codigoDev})`}
          </Text>

          <View style={styles.codeContainer}>
            {codigo.map((value, index) => (
              <TextInput
                key={index}
                style={styles.codeInput}
                keyboardType="numeric"
                maxLength={1}
                ref={inputs[index]}
                value={value}
                onChangeText={(val) => handleChange(val, index)}
                editable={!loading}
              />
            ))}
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleVerificar}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Verificar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} disabled={loading}>
            <Text style={styles.exitText}>Voltar</Text>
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
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  backButtonText: {
    color: '#4A90E2',
    fontSize: 16,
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
  button: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 25,
    marginVertical: 8,
    width: '100%',
    alignItems: 'center',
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
    marginTop: 20,
    fontSize: 14,
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    marginBottom: 20,
  },
  codeInput: {
    width: 50,
    height: 50,
    textAlign: 'center',
    fontSize: 18,
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    color: '#000',
  },
});