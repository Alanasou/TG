import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function Favoritos() {
  const navigation = useNavigation();
  const [favorites, setFavorites] = useState([
    {
      id: '1',
      name: 'Ana Carolina',
      rating: 4.9,
      specialty: 'Especialista em Cães',
      price: 45,
      reviews: 128,
    },
    {
      id: '2',
      name: 'Lucas Souza',
      rating: 4.7,
      specialty: 'Especialista em Gatos',
      price: 40,
      reviews: 95,
    },
    {
      id: '3',
      name: 'Clara Mariana',
      rating: 5.0,
      specialty: 'Pets Idosos',
      price: 50,
      reviews: 156,
    },
  ]);

  const handleRemoveFavorite = (petSitterId) => {
    Alert.alert(
      'Remover dos Favoritos',
      'Tem certeza que deseja remover este petsitter dos favoritos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Remover', 
          style: 'destructive',
          onPress: () => {
            setFavorites(favorites.filter(item => item.id !== petSitterId));
          }
        },
      ]
    );
  };

  const handlePetSitterPress = (petSitter) => {
    // Aqui você pode navegar para a tela de detalhes do petsitter
    Alert.alert(
      'Petsitter Selecionado',
      `Você selecionou ${petSitter.name}`,
      [
        { text: 'OK' },
        { 
          text: 'Ver Perfil', 
          onPress: () => {
            // Navegar para tela de perfil do petsitter
            console.log('Navegar para perfil de:', petSitter.name);
          }
        },
      ]
    );
  };

  const handleContact = (petSitter) => {
    Alert.alert(
      'Entrar em Contato',
      `Deseja entrar em contato com ${petSitter.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Contatar', 
          onPress: () => {
            // Lógica para contatar o petsitter
            console.log('Contatando:', petSitter.name);
          }
        },
      ]
    );
  };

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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meus Favoritos</Text>
        <Text style={styles.subtitle}>
          {favorites.length} petsitter{favorites.length !== 1 ? 's' : ''} favoritado{favorites.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.favoritesList}>
        {favorites.map((petSitter) => (
          <TouchableOpacity
            key={petSitter.id}
            style={styles.favoriteCard}
            onPress={() => handlePetSitterPress(petSitter)}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <View style={styles.petSitterInfo}>
                <View style={styles.placeholderImage}>
                  <Ionicons name="person" size={24} color="#999" />
                </View>
                <View style={styles.petSitterDetails}>
                  <Text style={styles.petSitterName}>{petSitter.name}</Text>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={16} color="#FFD700" />
                    <Text style={styles.ratingText}>{petSitter.rating}</Text>
                    <Text style={styles.reviews}>({petSitter.reviews} reviews)</Text>
                  </View>
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.removeButton}
                onPress={() => handleRemoveFavorite(petSitter.id)}
              >
                <Ionicons name="heart" size={24} color="#FF6B6B" />
              </TouchableOpacity>
            </View>

            <View style={styles.specialtyContainer}>
              <Text style={styles.specialtyText}>{petSitter.specialty}</Text>
            </View>

            <View style={styles.cardFooter}>
              <View style={styles.priceContainer}>
                <Text style={styles.price}>R$ {petSitter.price}</Text>
                <Text style={styles.priceLabel}>/diária</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.contactButton}
                onPress={() => handleContact(petSitter)}
              >
                <Text style={styles.contactButtonText}>Contatar</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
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
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FEFAF6',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginTop: 20,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  exploreButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  exploreButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  favoritesList: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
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
  petSitterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  placeholderImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#FFC9A9',
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  petSitterDetails: {
    marginLeft: 12,
    flex: 1,
  },
  petSitterName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
    color: '#1E1E1E',
  },
  reviews: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  removeButton: {
    padding: 4,
  },
  specialtyContainer: {
    backgroundColor: '#B5E48C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  specialtyText: {
    fontSize: 12,
    color: '#1E1E1E',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 2,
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