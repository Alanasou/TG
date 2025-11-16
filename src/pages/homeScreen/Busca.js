import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Keyboard,
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function Busca() {
  const navigation = useNavigation();
  const route = useRoute();
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const searchInputRef = useRef(null);

  // Categorias (as mesmas da tela principal)
  const categories = [
    { id: '1', icon: 'map', label: 'Passeio', color: '#FF6B6B' },
    { id: '2', icon: 'bed', label: 'Hospedagem', color: '#B5E48C' },
    { id: '3', icon: 'school', label: 'Creche', color: '#FFC9A9' },
    { id: '4', icon: 'medkit', label: 'Medicação', color: '#4A90E2' },
  ];

  // Serviços de exemplo
  const allServices = [
    {
      id: '1',
      name: 'Ana Carolina - Passeios',
      service: 'Passeio',
      rating: 4.9,
      reviews: 128,
      price: 45,
      description: 'Especialista em passeios com cães de grande porte',
      category: 'Passeio'
    },
    {
      id: '2',
      name: 'Hotel Pet Paradise',
      service: 'Hospedagem',
      rating: 4.7,
      reviews: 89,
      price: 80,
      description: 'Hospedagem premium com monitoramento 24h',
      category: 'Hospedagem'
    },
    {
      id: '3',
      name: 'Creche Dog Happy',
      service: 'Creche',
      rating: 4.8,
      reviews: 156,
      price: 60,
      description: 'Creche diária com atividades recreativas',
      category: 'Creche'
    },
    {
      id: '4',
      name: 'Dr. Pet Saúde',
      service: 'Medicação',
      rating: 5.0,
      reviews: 203,
      price: 35,
      description: 'Aplicação de medicamentos e cuidados especiais',
      category: 'Medicação'
    },
    {
      id: '5',
      name: 'Lucas Souza - Passeios',
      service: 'Passeio',
      rating: 4.6,
      reviews: 94,
      price: 40,
      description: 'Passeios personalizados por bairro',
      category: 'Passeio'
    },
    {
      id: '6',
      name: 'Farmácia Pet',
      service: 'Medicação',
      rating: 4.9,
      reviews: 167,
      price: 25,
      description: 'Entrega de medicamentos e produtos pet',
      category: 'Medicação'
    },
  ];

  // Buscas recentes
  const [recentSearches, setRecentSearches] = useState([
    'Banho e tosa',
    'Vacinação',
    'Pet sitter'
  ]);

  useEffect(() => {
    // Auto focus no input
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);

    // Verifica se veio uma categoria da tela principal
    if (route.params?.category) {
      const category = categories.find(cat => cat.label === route.params.category);
      if (category) {
        handleCategorySelect(category);
      }
    }
  }, [route.params?.category]);

  const handleSearch = (text) => {
    setSearchText(text);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSearchText(category.label);
    Keyboard.dismiss();
  };

  const handleSearchSubmit = () => {
    if (searchText.trim()) {
      // Adiciona à lista de buscas recentes
      if (!recentSearches.includes(searchText)) {
        setRecentSearches(prev => [searchText, ...prev.slice(0, 4)]);
      }
      Keyboard.dismiss();
    }
  };

  const handleClearSearch = () => {
    setSearchText('');
    setSelectedCategory(null);
  };

  const handleRecentSearch = (search) => {
    setSearchText(search);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  // Filtra os serviços baseado no texto da busca ou categoria selecionada
  const filteredServices = allServices.filter(service => {
    if (selectedCategory) {
      return service.category === selectedCategory.label;
    }
    if (searchText) {
      return (
        service.name.toLowerCase().includes(searchText.toLowerCase()) ||
        service.service.toLowerCase().includes(searchText.toLowerCase()) ||
        service.description.toLowerCase().includes(searchText.toLowerCase()) ||
        service.category.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    return false;
  });

  const renderServiceItem = ({ item }) => (
    <TouchableOpacity style={styles.serviceCard}>
      <View style={styles.serviceHeader}>
        <View style={styles.serviceInfo}>
          <Text style={styles.serviceName}>{item.name}</Text>
          <View style={[
            styles.serviceType,
            { backgroundColor: categories.find(cat => cat.label === item.category)?.color || '#FFC9A9' }
          ]}>
            <Text style={styles.serviceTypeText}>{item.service}</Text>
          </View>
        </View>
        <View style={styles.ratingContainer}>
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
          <Text style={styles.reviews}>({item.reviews} reviews)</Text>
        </View>
      </View>
      
      <Text style={styles.serviceDescription}>{item.description}</Text>
      
      <View style={styles.serviceFooter}>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>R$ {item.price}</Text>
          <Text style={styles.priceLabel}>/serviço</Text>
        </View>
        <TouchableOpacity style={styles.contactButton}>
          <Text style={styles.contactButtonText}>Contatar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        { backgroundColor: item.color },
        selectedCategory?.id === item.id && styles.selectedCategory
      ]}
      onPress={() => handleCategorySelect(item)}
    >
      <FontAwesome5
        name={item.icon}
        size={20}
        color="#1E1E1E"
      />
      <Text style={styles.categoryLabel}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  const renderRecentSearchItem = ({ item, index }) => (
    <TouchableOpacity 
      style={styles.recentSearchItem}
      onPress={() => handleRecentSearch(item)}
    >
      <Ionicons name="time-outline" size={16} color="#666666" />
      <Text style={styles.recentSearchText}>{item}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FEFAF6" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1E1E1E" />
        </TouchableOpacity>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            ref={searchInputRef}
            style={styles.searchInput}
            value={searchText}
            onChangeText={handleSearch}
            placeholder="Buscar produtos, serviços..."
            placeholderTextColor="#999"
            returnKeyType="search"
            onSubmitEditing={handleSearchSubmit}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={handleClearSearch}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Categorias */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categorias</Text>
          <FlatList
            data={categories}
            renderItem={renderCategoryItem}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          />
        </View>

        {/* Resultados da Busca */}
        {(searchText || selectedCategory) && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>
                {filteredServices.length} resultado{filteredServices.length !== 1 ? 's' : ''} encontrado{filteredServices.length !== 1 ? 's' : ''}
                {selectedCategory && ` em ${selectedCategory.label}`}
              </Text>
              {(searchText || selectedCategory) && (
                <TouchableOpacity onPress={handleClearSearch}>
                  <Text style={styles.clearText}>Limpar</Text>
                </TouchableOpacity>
              )}
            </View>

            {filteredServices.length > 0 ? (
              <FlatList
                data={filteredServices}
                renderItem={renderServiceItem}
                keyExtractor={item => item.id}
                scrollEnabled={false}
                contentContainerStyle={styles.resultsList}
              />
            ) : (
              <View style={styles.noResults}>
                <Ionicons name="search-outline" size={48} color="#DDDDDD" />
                <Text style={styles.noResultsTitle}>Nenhum resultado encontrado</Text>
                <Text style={styles.noResultsText}>
                  Tente buscar com outros termos ou explore as categorias
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Buscas Recentes (só mostra quando não há busca ativa) */}
        {!searchText && !selectedCategory && recentSearches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Buscas Recentes</Text>
              <TouchableOpacity onPress={clearRecentSearches}>
                <Text style={styles.clearText}>Limpar</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.recentSearchesList}>
              {recentSearches.map((search, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.recentSearchItem}
                  onPress={() => handleRecentSearch(search)}
                >
                  <Ionicons name="time-outline" size={16} color="#666666" />
                  <Text style={styles.recentSearchText}>{search}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Mensagem inicial */}
        {!searchText && !selectedCategory && filteredServices.length === 0 && (
          <View style={styles.initialMessage}>
            <Ionicons name="search-outline" size={64} color="#DDDDDD" />
            <Text style={styles.initialTitle}>Encontre serviços para seu pet</Text>
            <Text style={styles.initialText}>
              Digite na barra de busca ou selecione uma categoria para começar
            </Text>
          </View>
        )}
      </ScrollView>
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
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1E1E1E',
    padding: 0,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1E1E',
    marginBottom: 12,
  },
  clearText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
  },
  categoriesList: {
    paddingRight: 16,
  },
  categoryCard: {
    width: 100,
    height: 100,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedCategory: {
    borderWidth: 2,
    borderColor: '#1E1E1E',
  },
  categoryLabel: {
    fontSize: 12,
    marginTop: 8,
    color: '#1E1E1E',
    fontWeight: '500',
    textAlign: 'center',
  },
  recentSearchesList: {
    gap: 8,
  },
  recentSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  recentSearchText: {
    flex: 1,
    fontSize: 14,
    color: '#1E1E1E',
    marginLeft: 12,
  },
  resultsSection: {
    padding: 16,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  resultsList: {
    paddingBottom: 20,
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#1E1E1E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E1E1E',
    marginBottom: 4,
  },
  serviceType: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  serviceTypeText: {
    fontSize: 12,
    color: '#1E1E1E',
    fontWeight: '600',
  },
  ratingContainer: {
    alignItems: 'flex-end',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
    color: '#1E1E1E',
  },
  reviews: {
    fontSize: 12,
    color: '#666666',
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 12,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  priceLabel: {
    fontSize: 12,
    color: '#666666',
    marginLeft: 2,
  },
  contactButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
  },
  initialMessage: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  initialTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  initialText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
  },
});