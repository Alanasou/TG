import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

export default function TermosUso() {
  const [accepted, setAccepted] = useState(false);

  const handleAccept = () => {
    setAccepted(true);
    Alert.alert('Termos Aceitos', 'Obrigado por aceitar nossos termos de uso!');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Termos de Uso</Text>
        <Text style={styles.subtitle}>Política de Privacidade</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.welcome}>
          Bem-vindo ao Rolê de Pet!
        </Text>
        <Text style={styles.intro}>
          Ao utilizar nosso aplicativo, você concorda com os seguintes termos e condições:
        </Text>

        <View style={styles.termsSection}>
          <Text style={styles.termTitle}>1. Aceitação dos Termos</Text>
          <Text style={styles.termText}>
            Ao acessar e usar o Rolê de Pet, você aceita e concorda em cumprir estes Termos de Uso.
          </Text>

          <Text style={styles.termTitle}>2. Cadastro e Conta</Text>
          <Text style={styles.termText}>
            • Você deve ter pelo menos 18 anos para criar uma conta{'\n'}
            • Forneça informações verdadeiras e atualizadas{'\n'}
            • Mantenha sua senha em segurança{'\n'}
            • Você é responsável por todas as atividades na sua conta
          </Text>

          <Text style={styles.termTitle}>3. Serviços de PetSitting</Text>
          <Text style={styles.termText}>
            • Petsitters são independentes e não funcionários do Rolê de Pet{'\n'}
            • Realize a avaliação do petsitter após o serviço{'\n'}
            • Comunique qualquer problema imediatamente{'\n'}
            • Respeite os combinados de horário e valor
          </Text>

          <Text style={styles.termTitle}>4. Pagamentos</Text>
          <Text style={styles.termText}>
            • Os valores são combinados diretamente com o petsitter{'\n'}
            • O app não se responsabiliza por transações financeiras{'\n'}
            • Cancelamentos devem ser comunicados com antecedência
          </Text>

          <Text style={styles.termTitle}>5. Responsabilidades</Text>
          <Text style={styles.termText}>
            • Mantenha as vacinas do seu pet em dia{'\n'}
            • Informe sobre comportamentos específicos do animal{'\n'}
            • Forneça alimentos e itens necessários{'\n'}
            • Petsitters devem tratar os animais com respeito e cuidado
          </Text>

          <Text style={styles.termTitle}>6. Privacidade</Text>
          <Text style={styles.termText}>
            • Seus dados pessoais são protegidos conforme nossa Política de Privacidade{'\n'}
            • Não compartilhamos seus dados com terceiros sem consentimento{'\n'}
            • Fotos dos pets podem ser usadas apenas para identificação no app
          </Text>

          <Text style={styles.termTitle}>7. Conduta do Usuário</Text>
          <Text style={styles.termText}>
            Proibido:{'\n'}
            • Fornecer informações falsas{'\n'}
            • Praticar assédio ou discriminação{'\n'}
            • Danificar propriedade alheia{'\n'}
            • Maus-tratos aos animais
          </Text>

          <Text style={styles.termTitle}>8. Cancelamento e Suspensão</Text>
          <Text style={styles.termText}>
            Reservamo-nos o direito de suspender contas que violarem estes termos ou apresentarem comportamento inadequado.
          </Text>

          <Text style={styles.termTitle}>9. Limitação de Responsabilidade</Text>
          <Text style={styles.termText}>
            O Rolê de Pet atua como intermediário e não se responsabiliza por:{'\n'}
            • Acidentes com pets{'\n'}
            • Problemas entre usuários{'\n'}
            • Objetos pessoais danificados ou perdidos
          </Text>

          <Text style={styles.termTitle}>10. Alterações nos Termos</Text>
          <Text style={styles.termText}>
            Podemos atualizar estes termos periodicamente. Notificaremos sobre mudanças significativas.
          </Text>
        </View>

        <View style={styles.contactInfo}>
          <Text style={styles.contactTitle}>Dúvidas?</Text>
          <Text style={styles.contactText}>
            Entre em contato: suporte@roledepet.com
          </Text>
        </View>

        {!accepted && (
          <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
            <Text style={styles.acceptButtonText}>Aceitar Termos</Text>
          </TouchableOpacity>
        )}

        {accepted && (
          <View style={styles.acceptedMessage}>
            <Text style={styles.acceptedText}>Termos aceitos em {new Date().toLocaleDateString()}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFAF6',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  welcome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 8,
    textAlign: 'center',
  },
  intro: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
  termsSection: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  termTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginTop: 16,
    marginBottom: 8,
  },
  termText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  contactInfo: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#B5E48C',
    marginBottom: 20,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#666',
  },
  acceptButton: {
    backgroundColor: '#B5E48C',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: '#1E1E1E',
    fontWeight: 'bold',
    fontSize: 18,
  },
  acceptedMessage: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#B5E48C',
    alignItems: 'center',
  },
  acceptedText: {
    fontSize: 16,
    color: '#1E1E1E',
    fontWeight: '600',
  },
});