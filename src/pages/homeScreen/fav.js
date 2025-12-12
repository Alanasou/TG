import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';

export default function Favoritos() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    if (isFocused) {
      carregarUsuarioEFavoritos();
    }
  }, [isFocused]);

  const carregarUsuarioEFavoritos = async () => {
    try {
      setLoading(true);
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuario(usuarioObj);
        await carregarFavoritos(usuarioObj.id);
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      setLoading(false);
    }
  };

  const carregarFavoritos = async (usuarioId) => {
    try {
      const response = await api.get(`/favoritos/tutor/${usuarioId}`);
      
      if (response.data) {
        setFavorites(response.data);
      } else {
        setFavorites([]);
      }
    } catch (error) {
      console.error('Erro ao carregar favoritos:', error);
      setFavorites([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRemoveFavorite = async (petsitterId) => {
    if (!usuario) return;

    Alert.alert(
      'Remover dos Favoritos',
      'Tem certeza que deseja remover este petsitter dos favoritos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Remover', 
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await api.delete('/favoritos', {
                data: {
                  tutor_id: usuario.id,
                  petsitter_id: petsitterId
                }
              });

              if (response.data.success) {
                setFavorites(favorites.filter(item => item.id !== petsitterId));
                Alert.alert('Sucesso', 'Petsitter removido dos favoritos');
              }
            } catch (error) {
              console.error('Erro ao remover favorito:', error);
              Alert.alert('Erro', 'Não foi possível remover o favorito');
            }
          }
        },
      ]
    );
  };

  // FUNÇÃO CORRIGIDA: Navegar para perfil privado do petsitter
  const handlePetSitterPress = (petSitter) => {
    if (usuario && usuario.tipo === 'pessoa_fisica') {
      navigation.navigate('PetsitterProfile', { petsitterId: petSitter.id });
    } else {
      navigation.navigate('PerfilPetsitter', { petsitterId: petSitter.id });
    }
  };

  const handleContact = (petSitter) => {
    navigation.navigate('Chat', { petsitter: petSitter });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (usuario) {
      await carregarFavoritos(usuario.id);
    }
  };

  const renderFavoriteItem = ({ item }) => (
    <TouchableOpacity
      style={styles.favoriteCard}
      onPress={() => handlePetSitterPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.petSitterInfo}>
          {item.foto ? (
            <Image source={{ uri: item.foto }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={24} color="#999" />
            </View>
          )}
          <View style={styles.petSitterDetails}>
            <Text style={styles.petSitterName}>{item.name}</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.ratingText}>{item.rating || 4.5}</Text>
              <Text style={styles.reviews}>({item.reviews_count || 0} reviews)</Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.removeButton}
          onPress={() => handleRemoveFavorite(item.id)}
        >
          <Ionicons name="heart" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      <View style={styles.specialtyContainer}>
        <Text style={styles.specialtyText}>{item.servicos || 'Serviços diversos'}</Text>
      </View>

      {item.descricao && (
        <Text style={styles.description} numberOfLines={2}>
          {item.descricao}
        </Text>
      )}

      <View style={styles.cardFooter}>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>R$ {item.preco_medio || 45}</Text>
          <Text style={styles.priceLabel}>/diária</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.contactButton}
          onPress={() => handleContact(item)}
        >
          <Text style={styles.contactButtonText}>Contatar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Carregando favoritos...</Text>
      </View>
    );
  }

  if (favorites.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="heart-outline" size={80} color="#DDD" />
        <Text style={styles.emptyTitle}>Nenhum favorito</Text>
        <Text style={styles.emptyText}>
          Você ainda não adicionou nenhum petsitter aos favoritos.
        </Text>
        <TouchableOpacity 
          style={styles.exploreButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.exploreButtonText}>Explorar Petsitters</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meus Favoritos</Text>
        <Text style={styles.subtitle}>
          {favorites.length} petsitter{favorites.length !== 1 ? 's' : ''} favoritado{favorites.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={favorites}
        renderItem={renderFavoriteItem}
        keyExtractor={item => item.id.toString()}
        style={styles.favoritesList}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF6B6B']}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FEFAF6' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },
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
  title: { fontSize: 28, fontWeight: 'bold', color: '#1E1E1E', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
  favoritesList: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 20 },
  favoriteCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#FFC9A9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  petSitterInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 12 },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#FFC9A9',
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  petSitterDetails: { flex: 1 },
  petSitterName: { fontSize: 18, fontWeight: 'bold', color: '#1E1E1E', marginBottom: 4 },
  ratingContainer: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { fontSize: 14, fontWeight: '600', marginLeft: 4, color: '#1E1E1E' },
  reviews: { fontSize: 12, color: '#666', marginLeft: 6 },
  removeButton: { padding: 4 },
  specialtyContainer: {
    backgroundColor: '#B5E48C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  specialtyText: { fontSize: 12, color: '#1E1E1E', fontWeight: '600' },
  description: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceContainer: { flexDirection: 'row', alignItems: 'baseline' },
  price: { fontSize: 20, fontWeight: 'bold', color: '#1E1E1E' },
  priceLabel: { fontSize: 14, color: '#666', marginLeft: 2 },
  contactButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  contactButtonText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FEFAF6',
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 24, fontWeight: 'bold', color: '#1E1E1E', marginTop: 20, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 30 },
  exploreButton: { backgroundColor: '#FF6B6B', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  exploreButtonText: { color: '#FFF', fontWeight: '600', fontSize: 16 },
});