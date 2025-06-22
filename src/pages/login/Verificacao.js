import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ImageBackground } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useState, useRef } from 'react';

export default function Verificacao({ navigation }) {
  const [codigo, setCodigo] = useState(['', '', '', '']);
  const inputs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  const handleChange = (value, index) => {
    const newCodigo = [...codigo];
    newCodigo[index] = value;

    setCodigo(newCodigo);

    if (value && index < 3) {
      inputs[index + 1].current.focus();
    }
  };

  const handleVerificar = () => {
    const codigoFinal = codigo.join('');
    if (codigoFinal.length === 4) {
      navigation.navigate('AlterarSenha');
    } else {
      alert('Digite os 4 dígitos do código');
    }
  };

  return (
  <View style={styles.container}>
      <ImageBackground source={require('../../../assets/estampa2.png')} style={styles.background} resizeMode="cover">
        <View style={styles.card}>
          <Image source={require('../../../assets/logo1.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title}>Código de Verificação</Text>
          <Text style={styles.subtitle}>Enviamos um código de verificação para: (99)99999-9999</Text>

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
              />
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={ () => navigation.replace('Alterar', handleVerificar)}>
            <Text style={styles.buttonText}>Verificar</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()}>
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
  input: {
  width: '100%',
  backgroundColor: '#f9f9f9',
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 10,
  paddingVertical: 10,
  paddingHorizontal: 15,
  marginBottom: 12,
  color: '#000',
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
