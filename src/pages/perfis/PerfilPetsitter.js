// src/pages/perfis/PerfilPetsitter.js
import React, { useState, useEffect } from 'react'; // Adicione useEffect
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../../services/api'; // Importar a API

export default function PerfilPetsitter() {
  const navigation = useNavigation();
  const route = useRoute();
  const { petsitterId } = route.params || {};
  const [petsitter, setPetsitter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [servicos, setServicos] = useState([]);

  useEffect(() => {
    if (petsitterId) {
      carregarPerfilPetsitter();
    }
  }, [petsitterId]);

  const carregarPerfilPetsitter = async () => {
    try {
      setLoading(true);
      // Buscar dados do petsitter
      const response = await api.get(`/usuarios/petsitter/${petsitterId}`);
      setPetsitter(response.data);
      
      // Buscar serviços oferecidos
      const servicosResponse = await api.get(`/servicos/petsitter/${petsitterId}`);
      setServicos(servicosResponse.data);
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
      Alert.alert('Erro', 'Não foi possível carregar o perfil do petsitter');
    } finally {
      setLoading(false);
    }
  };

  const handleContact = () => {
    navigation.navigate('Chat', { petsitter });
  };

  const handleAgendar = () => {
    navigation.navigate('Calendario', { petsitterSelecionado: petsitter });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleVerAvaliacoes = () => {
    navigation.navigate('Avaliacoes', { petsitterId: petsitter.id });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
      </View>
    );
  }

  if (!petsitter) {
    return (
      <View style={styles.container}>
        <Text>Erro: Petsitter não encontrado</Text>
      </View>
    );
  }

  // Calcular rating médio
  const ratingMedio = petsitter.avaliacoes?.length > 0 
    ? (petsitter.avaliacoes.reduce((acc, av) => acc + av.nota, 0) / petsitter.avaliacoes.length).toFixed(1)
    : '0.0';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FEFAF6" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#1E1E1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil do Petsitter</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Foto e Informações Básicas */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {petsitter.foto ? (
              <Image source={{ uri: petsitter.foto }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={50} color="#999" />
              </View>
            )}
          </View>
          
          <Text style={styles.userName}>{petsitter.nome}</Text>
          <Text style={styles.userLocation}>
            <Ionicons name="location-outline" size={16} color="#666" />
            {petsitter.cidade && petsitter.estado 
              ? `${petsitter.cidade}, ${petsitter.estado}`
              : 'Localização não informada'
            }
          </Text>
          
          <View style={styles.ratingContainer}>
            <TouchableOpacity onPress={handleVerAvaliacoes} style={styles.ratingTouchable}>
              <Ionicons name="star" size={20} color="#FFD700" />
              <Text style={styles.ratingText}>{ratingMedio}</Text>
              <Text style={styles.reviews}>({petsitter.avaliacoes?.length || 0} avaliações)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Serviços */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Serviços Oferecidos</Text>
          <View style={styles.servicosContainer}>
            {servicos.length > 0 ? (
              servicos.map((servico) => (
                <View key={servico.id} style={styles.servicoItem}>
                  <Ionicons name="checkmark-circle" size={16} color="#B5E48C" />
                  <Text style={styles.servicoText}>{servico.nome}</Text>
                  <Text style={styles.servicoPrice}>R$ {servico.preco_base}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.noServicesText}>Nenhum serviço cadastrado</Text>
            )}
          </View>
        </View>

        {/* Descrição */}
        {petsitter.descricao && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sobre</Text>
            <Text style={styles.descriptionText}>{petsitter.descricao}</Text>
          </View>
        )}

        {/* Experiência */}
        {petsitter.experiencia && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experiência</Text>
            <Text style={styles.descriptionText}>{petsitter.experiencia}</Text>
          </View>
        )}

        {/* Informações de Contato */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contato</Text>
          {petsitter.telefone && (
            <View style={styles.contactItem}>
              <Ionicons name="call-outline" size={20} color="#666" />
              <Text style={styles.contactText}>{petsitter.telefone}</Text>
            </View>
          )}
          {petsitter.email && (
            <View style={styles.contactItem}>
              <Ionicons name="mail-outline" size={20} color="#666" />
              <Text style={styles.contactText}>{petsitter.email}</Text>
            </View>
          )}
        </View>

        {/* Estatísticas (Opcional) */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{petsitter.total_agendamentos || 0}</Text>
            <Text style={styles.statLabel}>Serviços Realizados</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{petsitter.clientes_ativos || 0}</Text>
            <Text style={styles.statLabel}>Clientes Ativos</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{petsitter.tempo_experiencia || '0'}</Text>
            <Text style={styles.statLabel}>Anos de Experiência</Text>
          </View>
        </View>
      </ScrollView>

      {/* Botões Fixos */}
      <View style={styles.footer}>
        <View style={styles.footerButtons}>
          <TouchableOpacity style={styles.contactButton} onPress={handleContact}>
            <Ionicons name="chatbubble-outline" size={20} color="#FFF" />
            <Text style={styles.contactButtonText}>Entrar em Contato</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.agendarButton} onPress={handleAgendar}>
            <Ionicons name="calendar-outline" size={20} color="#FFF" />
            <Text style={styles.agendarButtonText}>Agendar Serviço</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFAF6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FEFAF6',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    backgroundColor: '#FFF',
    padding: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#FFC9A9',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFC9A9',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 6,
    textAlign: 'center',
  },
  userLocation: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 4,
    marginRight: 8,
    color: '#1E1E1E',
  },
  reviews: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 12,
  },
  servicosContainer: {
    marginTop: 8,
  },
  servicoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    padding: 12,
    backgroundColor: '#FAFAFA',
    borderRadius: 8,
  },
  servicoText: {
    fontSize: 16,
    color: '#1E1E1E',
    marginLeft: 8,
    flex: 1,
  },
  servicoPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  noServicesText: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  descriptionText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 8,
  },
  contactText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 12,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  contactButton: {
    backgroundColor: '#666',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    flex: 1,
    marginRight: 8,
  },
  contactButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  agendarButton: {
    backgroundColor: '#FF6B6B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    flex: 1,
    marginLeft: 8,
  },
  agendarButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});