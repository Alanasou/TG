import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function FaleConosco() {

  const abrirEmail = (email, assunto = 'Contato - Rolê de Pet') => {
    const url = `mailto:${email}?subject=${encodeURIComponent(assunto)}`;
    
    Linking.openURL(url).catch(() => {
      Alert.alert(
        'Email de Contato',
        `Email: ${email}\n\nVocê pode copiar este email manualmente.`,
        [{ text: 'OK' }]
      );
    });
  };

  const abrirWhatsApp = () => {
    const phone = '5511999999999';
    const message = 'Olá! Gostaria de entrar em contato com o suporte do Rolê de Pet.';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    
    Linking.openURL(url).catch(() => {
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp');
    });
  };

  const mostrarEmail = (email, tipo) => {
    Alert.alert(
      `${tipo}`,
      `Email: ${email}\n\nToque em "Abrir Email" para enviar uma mensagem diretamente.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Abrir Email', onPress: () => abrirEmail(email) }
      ]
    );
  };

  const contatos = [
    {
      id: 1,
      tipo: 'Suporte Geral',
      email: 'suporte@roledepet.com',
      descricao: 'Dúvidas, problemas técnicos e ajuda geral',
      icone: 'help-circle',
      cor: '#FF6B6B'
    },
    {
      id: 2,
      tipo: 'Comercial',
      email: 'comercial@roledepet.com',
      descricao: 'Parcerias, negócios e oportunidades comerciais',
      icone: 'business',
      cor: '#B5E48C'
    },
    {
      id: 3,
      tipo: 'Denúncias',
      email: 'denuncias@roledepet.com',
      descricao: 'Reportar problemas com usuários ou serviços',
      icone: 'warning',
      cor: '#aaa7a2ff'
    }
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fale Conosco</Text>
        <Text style={styles.subtitle}>
          Entre em contato com nossa equipe de suporte
        </Text>
      </View>

      <View style={styles.content}>
        {/* WhatsApp */}
        <TouchableOpacity style={styles.whatsappCard} onPress={abrirWhatsApp}>
          <View style={[styles.iconContainer, { backgroundColor: '#25D366' }]}>
            <Ionicons name="logo-whatsapp" size={28} color="#FFF" />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactTitle}>WhatsApp</Text>
            <Text style={styles.contactDescription}>Suporte rápido e direto</Text>
            <Text style={styles.contactDetail}>(11) 99999-9999</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        {/* Contatos por Email */}
        <Text style={styles.sectionTitle}>Contatos por Email</Text>
        
        {contatos.map((contato) => (
          <TouchableOpacity 
            key={contato.id} 
            style={styles.contactCard}
            onPress={() => abrirEmail(contato.email)}
            onLongPress={() => mostrarEmail(contato.email, contato.tipo)}
            delayLongPress={500}
          >
            <View style={[styles.iconContainer, { backgroundColor: contato.cor }]}>
              <Ionicons name={contato.icone} size={24} color="#FFF" />
            </View>
            
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>{contato.tipo}</Text>
              <Text style={styles.contactDescription}>{contato.descricao}</Text>
              <Text style={styles.emailText}>{contato.email}</Text>
            </View>
            
            <View style={styles.contactActions}>
              <Ionicons name="mail-outline" size={20} color="#FF6B6B" />
              <Text style={styles.tapHint}>Toque para enviar email</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Informações de Atendimento */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>📅 Horário de Atendimento</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Segunda a Sexta</Text>
              <Text style={styles.infoValue}>9h às 18h</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Sábados</Text>
              <Text style={styles.infoValue}>9h às 13h</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Domingos</Text>
              <Text style={styles.infoValue}>Plantão</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Tempo de Resposta</Text>
              <Text style={styles.infoValue}>24-48 horas</Text>
            </View>
          </View>
        </View>

        {/* Ações Rápidas */}
        <View style={styles.quickActions}>
          <Text style={styles.quickActionsTitle}>⚡ Ações Rápidas</Text>
          
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => abrirEmail('suporte@roledepet.com', 'Problema Técnico - Rolê de Pet')}
          >
            <Ionicons name="bug-outline" size={20} color="#FF6B6B" />
            <Text style={styles.quickActionText}>Reportar Problema Técnico</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => abrirEmail('denuncias@roledepet.com', 'Denúncia - Rolê de Pet')}
          >
            <Ionicons name="warning-outline" size={20} color="#FF6B6B" />
            <Text style={styles.quickActionText}>Fazer uma Denúncia</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => abrirEmail('comercial@roledepet.com', 'Proposta Comercial - Rolê de Pet')}
          >
            <Ionicons name="rocket-outline" size={20} color="#FF6B6B" />
            <Text style={styles.quickActionText}>Proposta Comercial</Text>
          </TouchableOpacity>
        </View>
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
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
    lineHeight: 22,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  whatsappCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#25D366',
  },
  contactCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 4,
  },
  contactDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  contactDetail: {
    fontSize: 14,
    color: '#1E1E1E',
    fontWeight: '500',
  },
  emailText: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '500',
  },
  contactActions: {
    alignItems: 'center',
  },
  tapHint: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 16,
    marginTop: 8,
  },
  infoSection: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 12,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  infoItem: {
    width: '48%',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1E1E',
  },
  quickActions: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 12,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 14,
    color: '#1E1E1E',
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
});