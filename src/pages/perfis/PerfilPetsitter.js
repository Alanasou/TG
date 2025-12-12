import React, { useState, useEffect } from 'react';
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
  Share,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PerfilPetsitter() {
  const navigation = useNavigation();
  const route = useRoute();
  const { petsitterId } = route.params || {};

  const [petsitter, setPetsitter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [usuario, setUsuario] = useState(null);
  const [isFavorito, setIsFavorito] = useState(false);
  const [favoritando, setFavoritando] = useState(false);

  // Carregar usuário
  useEffect(() => {
    const carregarUsuario = async () => {
      try {
        const usuarioSalvo = await AsyncStorage.getItem('usuario');
        if (usuarioSalvo) {
          setUsuario(JSON.parse(usuarioSalvo));
        }
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
      }
    };
    carregarUsuario();
  }, []);

  // Carregar perfil do petsitter
  useEffect(() => {
    const carregarPerfilPetsitter = async () => {
      if (!petsitterId) return;
      try {
        setLoading(true);
        const response = await api.get(`/perfil-publico/${petsitterId}`);
        setPetsitter(response.data);
      } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        Alert.alert('Erro', 'Não foi possível carregar o perfil do petsitter');
      } finally {
        setLoading(false);
      }
    };
    carregarPerfilPetsitter();
  }, [petsitterId]);

  // Verificar se é favorito
  useEffect(() => {
    const verificarFavorito = async () => {
      if (!usuario || !petsitterId) return;
      try {
        const response = await api.get(`/favoritos/verificar/${usuario.id}/${petsitterId}`);
        setIsFavorito(response.data.isFavorito);
      } catch (error) {
        console.error('Erro ao verificar favorito:', error);
      }
    };
    verificarFavorito();
  }, [usuario, petsitterId]);

  const handleToggleFavorito = async () => {
    if (!usuario || !usuario.id) {
      Alert.alert('Atenção', 'Faça login para adicionar aos favoritos');
      return;
    }

    try {
      setFavoritando(true);
      if (isFavorito) {
        await api.delete('/favoritos', {
          data: { tutor_id: usuario.id, petsitter_id: petsitterId },
        });
        setIsFavorito(false);
        Alert.alert('Sucesso', 'Removido dos favoritos');
      } else {
        await api.post('/favoritos', {
          tutor_id: usuario.id,
          petsitter_id: petsitterId,
        });
        setIsFavorito(true);
        Alert.alert('Sucesso', 'Adicionado aos favoritos');
      }
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error);
      Alert.alert('Erro', 'Não foi possível atualizar os favoritos');
    } finally {
      setFavoritando(false);
    }
  };

  const handleContact = () => {
    if (!usuario || !usuario.id) {
      Alert.alert('Atenção', 'Faça login para entrar em contato');
      return;
    }

    navigation.navigate('Chat', {
      petsitter: {
        id: petsitter.id,
        nome: petsitter.nome,
        foto: petsitter.foto_perfil,
      },
    });
  };

  const handleAgendar = () => {
    if (!usuario || !usuario.id) {
      Alert.alert('Atenção', 'Faça login para agendar um serviço');
      return;
    }

    navigation.navigate('Calendario', {
      petsitterSelecionado: {
        id: petsitter.id,
        nome: petsitter.nome,
        petsitter_id: petsitter.id,
      },
    });
  };

  const handleBack = () => navigation.goBack();

  const handleVerAvaliacoes = () => {
    navigation.navigate('Avaliacoes', {
      petsitterId: petsitter.id,
      petsitterNome: petsitter.nome,
    });
  };

  const handleCompartilhar = async () => {
    try {
      await Share.share({
        message: `Confira o perfil do petsitter ${petsitter.nome} no App PetCare!\nLink: petcareapp://perfil-petsitter/${petsitter.id}`,
        title: `Perfil do ${petsitter.nome}`,
      });
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
    }
  };

  const handleLigar = () => {
    if (petsitter.telefone) {
      Linking.openURL(`tel:${petsitter.telefone}`);
    } else {
      Alert.alert('Informação', 'Telefone não disponível');
    }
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
        <Text>Petsitter não encontrado</Text>
      </View>
    );
  }

  const ratingMedio = petsitter.avaliacao_media?.toFixed(1) || '0.0';
  const totalAvaliacoes = petsitter.total_avaliacoes || 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FEFAF6" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#1E1E1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil do Petsitter</Text>
        <TouchableOpacity style={styles.shareButton} onPress={handleCompartilhar}>
          <Ionicons name="share-outline" size={24} color="#1E1E1E" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Foto e Informações Básicas */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {petsitter.foto_perfil ? (
              <Image
                source={{ uri: petsitter.foto_perfil }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={50} color="#999" />
              </View>
            )}
          </View>

          <View style={styles.nameContainer}>
            <Text style={styles.userName}>{petsitter.nome}</Text>
            {usuario && usuario.id === petsitter.id && (
              <TouchableOpacity
                style={styles.editProfileButton}
                onPress={() => navigation.navigate('PetsitterProfile')}
              >
                <Ionicons name="pencil" size={16} color="#FFF" />
                <Text style={styles.editProfileText}>Editar Perfil</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.userLocation}>
            <Ionicons name="location-outline" size={16} color="#666" />
            {petsitter.cidade && petsitter.estado
              ? ` ${petsitter.cidade}, ${petsitter.estado}`
              : ' Localização não informada'}
          </Text>

          <View style={styles.ratingContainer}>
            <TouchableOpacity onPress={handleVerAvaliacoes} style={styles.ratingTouchable}>
              <Ionicons name="star" size={20} color="#FFD700" />
              <Text style={styles.ratingText}>{ratingMedio}</Text>
              <Text style={styles.reviews}>({totalAvaliacoes} avaliações)</Text>
            </TouchableOpacity>
          </View>

          {usuario && usuario.id !== petsitter.id && (
            <TouchableOpacity
              style={[styles.favoritoButton, isFavorito && styles.favoritoButtonAtivo]}
              onPress={handleToggleFavorito}
              disabled={favoritando}
            >
              <Ionicons
                name={isFavorito ? 'heart' : 'heart-outline'}
                size={20}
                color={isFavorito ? '#FFF' : '#666'}
              />
              <Text
                style={[styles.favoritoButtonText, isFavorito && styles.favoritoButtonTextAtivo]}
              >
                {isFavorito ? 'Favorito' : 'Adicionar aos Favoritos'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Estatísticas */}
        <View style={styles.statsSection}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{petsitter.total_servicos_realizados || 0}</Text>
            <Text style={styles.statLabel}>Serviços Realizados</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{petsitter.total_seguidores || 0}</Text>
            <Text style={styles.statLabel}>Seguidores</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{petsitter.anos_experiencia || 0}</Text>
            <Text style={styles.statLabel}>Anos de Experiência</Text>
          </View>
        </View>

        {/* Serviços */}
        {petsitter.servicos?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Serviços Oferecidos</Text>
            <View style={styles.servicosContainer}>
              {petsitter.servicos.map((servico) => (
                <View key={servico.id} style={styles.servicoItem}>
                  <Ionicons name="checkmark-circle" size={16} color="#B5E48C" />
                  <Text style={styles.servicoText}>{servico.nome}</Text>
                  <Text style={styles.servicoPrice}>R$ {servico.preco_base}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Descrição, Experiência, Formação, Disponibilidade */}
        {['descricao', 'experiencia', 'formacoes', 'disponibilidade'].map((campo) =>
          petsitter[campo] ? (
            <View key={campo} style={styles.section}>
              <Text style={styles.sectionTitle}>
                {campo.charAt(0).toUpperCase() + campo.slice(1)}
              </Text>
              <Text style={styles.descriptionText}>{petsitter[campo]}</Text>
            </View>
          ) : null
        )}

        {/* Contato */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contato</Text>
          {petsitter.telefone && (
            <TouchableOpacity style={styles.contactItem} onPress={handleLigar}>
              <Ionicons name="call-outline" size={20} color="#666" />
              <Text style={styles.contactText}>{petsitter.telefone}</Text>
            </TouchableOpacity>
          )}
          {petsitter.email && (
            <View style={styles.contactItem}>
              <Ionicons name="mail-outline" size={20} color="#666" />
              <Text style={styles.contactText}>{petsitter.email}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Botões Fixos */}
      {usuario && usuario.id !== petsitter.id && (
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
      )}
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
  shareButton: {
    padding: 8,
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
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginRight: 10,
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  editProfileText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '600',
    marginLeft: 4,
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
    marginBottom: 16,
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
  favoritoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  favoritoButtonAtivo: {
    backgroundColor: '#FF6B6B',
  },
  favoritoButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    marginLeft: 6,
  },
  favoritoButtonTextAtivo: {
    color: '#FFF',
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
    flex: 1,
  },
  contactIcon: {
    marginLeft: 8,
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