import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  SafeAreaView,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../../services/api';

export default function Busca() {
  const navigation = useNavigation();
  const route = useRoute();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (route.params?.searchTerm) {
      setSearchTerm(route.params.searchTerm);
      handleSearch(route.params.searchTerm);
    }
  }, [route.params]);

  const handleSearch = async (term = searchTerm) => {
    if (!term.trim()) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError('');
      Keyboard.dismiss();

      console.log(`Buscando: "${term}"`);
      
      const response = await api.get(`/busca?q=${encodeURIComponent(term)}`);
      
      console.log(`Resultados encontrados: ${response.data.length}`);
      setResults(response.data);
      
    } catch (error) {
      console.error('Erro na busca:', error);
      setError('Erro ao buscar profissionais');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const renderPetsitter = ({ item }) => (
    <TouchableOpacity 
      style={styles.petsitterCard}
      onPress={() => navigation.navigate('PerfilPetsitter', { petsitter: item })}
    >
      <View style={styles.petsitterHeader}>
        {item.foto ? (
          <Image source={{ uri: item.foto }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={24} color="#999" />
          </View>
        )}
        
        <View style={styles.petsitterInfo}>
          <Text style={styles.name}>{item.name}</Text>
          
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
            <Text style={styles.reviews}>({item.reviews_count} reviews)</Text>
          </View>
          
          {item.servicos && (
            <Text style={styles.services} numberOfLines={1}>
              {item.servicos}
            </Text>
          )}
        </View>
      </View>

      {item.descricao && (
        <Text style={styles.description} numberOfLines={2}>
          {item.descricao}
        </Text>
      )}

      <View style={styles.cardFooter}>
        <Text style={styles.price}>R$ {item.preco_medio}/diária</Text>
        <TouchableOpacity 
          style={styles.contactButton}
          onPress={() => navigation.navigate('Chat', { petsitter: item })}
        >
          <Text style={styles.contactButtonText}>Contatar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header com campo de busca */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1E1E1E" />
        </TouchableOpacity>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#888" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar profissionais, serviços..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
            autoFocus={!route.params?.searchTerm}
          />
          
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={() => setSearchTerm('')}>
              <Ionicons name="close-circle" size={20} color="#888" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity 
          style={styles.searchButton}
          onPress={() => handleSearch()}
          disabled={loading}
        >
          <Ionicons name="search" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Resultados */}
      <View style={styles.content}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#FF6B6B" />
            <Text style={styles.loadingText}>Buscando profissionais...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={() => handleSearch()}
            >
              <Text style={styles.retryText}>Tentar Novamente</Text>
            </TouchableOpacity>
          </View>
        ) : searchTerm && results.length === 0 ? (
          <View style={styles.center}>
            <Ionicons name="search-outline" size={64} color="#CCC" />
            <Text style={styles.noResultsTitle}>Nenhum resultado encontrado</Text>
            <Text style={styles.noResultsText}>
              Não encontramos profissionais para "{searchTerm}"
            </Text>
          </View>
        ) : !searchTerm ? (
          <View style={styles.center}>
            <Ionicons name="search-outline" size={64} color="#CCC" />
            <Text style={styles.noResultsTitle}>O que você está procurando?</Text>
            <Text style={styles.noResultsText}>
              Digite um serviço ou nome de profissional
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.resultsCount}>
              {results.length} profissional{results.length !== 1 ? 'es' : ''} encontrado{results.length !== 1 ? 's' : ''}
            </Text>
            
            <FlatList
              data={results}
              renderItem={renderPetsitter}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFAF6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    backgroundColor: '#FFF',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    marginRight: 8,
    color: '#1E1E1E',
  },
  searchButton: {
    backgroundColor: '#FF6B6B',
    padding: 10,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 16,
  },
  errorText: {
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 16,
  },
  retryButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFF',
    fontWeight: '600',
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
  noResultsText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 20,
  },
  petsitterCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#1E1E1E',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#FFC9A9',
  },
  petsitterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFC9A9',
  },
  petsitterInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1E1E',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
    marginRight: 8,
    color: '#1E1E1E',
  },
  reviews: {
    fontSize: 12,
    color: '#666',
  },
  services: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  contactButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  contactButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
});