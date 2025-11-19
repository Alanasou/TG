import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Animated,
  PanResponder,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Image,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import Carousel from 'react-native-reanimated-carousel';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../services/api';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Componente da Sidebar de Notificações COMPLETO
function NotificationSidebar({ isVisible, onClose, notifications }) {
  const [pan] = useState(new Animated.Value(screenWidth));

  React.useEffect(() => {
    if (isVisible) {
      Animated.timing(pan, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(pan, {
        toValue: screenWidth,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dx > 0) {
        pan.setValue(gestureState.dx);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx > screenWidth / 3) {
        onClose();
      } else {
        Animated.timing(pan, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  const renderNotification = ({ item }) => (
    <TouchableOpacity style={styles.notificationItem}>
      <View style={styles.notificationIcon}>
        <Text style={styles.notificationIconText}>
          {item.type === 'message' ? '💬' : 
           item.type === 'system' ? '⚙️' : '🔔'}
        </Text>
      </View>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationTitle}>{item.title}</Text>
        <Text style={styles.notificationMessage}>{item.message}</Text>
        <Text style={styles.notificationTime}>{item.time}</Text>
      </View>
      {item.unread && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  if (!isVisible) return null;

  return (
    <>
      <TouchableOpacity 
        style={styles.overlay}
        onPress={onClose}
        activeOpacity={1}
      />
      <Animated.View 
        style={[
          styles.sidebar,
          {
            transform: [{ translateX: pan }]
          }
        ]}
        {...panResponder.panHandlers}
      >
        <SafeAreaView style={styles.sidebarContent}>
          <View style={styles.sidebarHeader}>
            <Text style={styles.sidebarTitle}>Notificações</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeIcon}>×</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={notifications}
            renderItem={renderNotification}
            keyExtractor={item => item.id}
            style={styles.notificationsList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyNotifications}>
                <Text style={styles.emptyIcon}>🔔</Text>
                <Text style={styles.emptyText}>Nenhuma notificação</Text>
                <Text style={styles.emptySubtext}>Novas notificações aparecerão aqui</Text>
              </View>
            }
          />

          <View style={styles.sidebarFooter}>
            <TouchableOpacity style={styles.footerButton}>
              <Text style={styles.footerButtonText}>Marcar todas como lidas</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.footerButton}>
              <Text style={styles.footerButtonText}>Limpar todas</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>
    </>
  );
}

export default function TelaPrincipal() {
  const navigation = useNavigation();
  const carouselRef = useRef(null);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [petSitters, setPetSitters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Buscar petsitters da API
  const fetchPetsitters = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Buscando petsitters da API...');
      
      const response = await api.get('/petsitters');
      
      console.log('Resposta da API:', response.data);
      
      if (response.data && Array.isArray(response.data)) {
        setPetSitters(response.data);
        console.log(`Carregados ${response.data.length} petsitters`);
      } else {
        setPetSitters([]);
        console.log('Nenhum petsitter encontrado');
      }
      
    } catch (error) {
      console.error('Erro ao buscar petsitters:', error);
      setError('Erro ao carregar petsitters');
      setPetSitters([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPetsitters();
  }, []);

  // Dados mockados - ajustar depois 
  const notifications = [
    {
      id: '1',
      type: 'message',
      title: 'Nova mensagem',
      message: 'Maria Silva enviou uma mensagem',
      time: '2 min atrás',
      unread: true
    },
    {
      id: '2',
      type: 'system',
      title: 'Atualização do sistema',
      message: 'Nova versão disponível',
      time: '1 hora atrás',
      unread: true
    },
    {
      id: '3',
      type: 'alert',
      title: 'Lembrete importante',
      message: 'Reunião em 30 minutos',
      time: 'Ontem',
      unread: false
    },
  ];

  const categories = [
    { icon: 'map', label: 'Passeio' },
    { icon: 'bed', label: 'Hospedagem' },
    { icon: 'school', label: 'Creche' },
    { icon: 'medkit', label: 'Medicação' },
  ];

  const promotions = [
    {
      id: 1,
      title: 'Banho e Tosa',
      discount: '20% OFF',
      description: 'Cuidados completos para seu pet',
    },
    {
      id: 2,
      title: 'Vacinação',
      discount: '15% OFF',
      description: 'Proteção e saúde garantida',
    },
    {
      id: 3,
      title: 'Acessórios Pet',
      discount: '30% OFF',
      description: 'Coleiras, brinquedos e mais',
    },
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  const renderSitterCard = ({ item, index }) => (
    <View style={styles.sitterCard}>
      <View style={styles.sitterImageContainer}>
        {item.foto ? (
          <Image 
            source={{ uri: item.foto }} 
            style={styles.sitterImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="person" size={32} color="#999" />
          </View>
        )}
      </View>
      
      <View style={styles.sitterInfo}>
        <Text style={styles.sitterName}>{item.nome}</Text>
        
        <View style={styles.ratingContainer}>
          <View style={styles.rating}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{item.avaliacao_media || 4.5}</Text>
          </View>
          <Text style={styles.reviews}>({item.total_avaliacoes || 128} reviews)</Text>
        </View>
        
        <View style={styles.specialtyContainer}>
          <Text style={styles.specialty}>
            {item.servicos_offerecidos || 'Especialista em Cães'}
          </Text>
        </View>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>R$ {item.preco_medio || 45}</Text>
          <Text style={styles.priceLabel}>/diária</Text>
        </View>

        <TouchableOpacity 
          style={styles.contactButton}
          onPress={() => navigation.navigate('Chat', { petsitter: item })}
        >
          <Text style={styles.contactButtonText}>Entrar em Contato</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity style={styles.favoriteButton}>
        <Ionicons name="heart-outline" size={20} color="#1E1E1E" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#FEFAF6" 
        translucent={false}
      />
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchPetsitters}
            colors={['#FF6B6B']}
            tintColor="#FF6B6B"
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.navigate('Perfil')}>
            <Ionicons name="person-circle-outline" size={36} color="#1E1E1E" />
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.hello}>Olá!</Text>
            <Text style={styles.subtitle}>Descubra produtos e serviços para seu pet</Text>
          </View>

          <TouchableOpacity 
            style={styles.bellButton}
            onPress={() => setNotificationsVisible(true)}
          >
            <Ionicons name="notifications-outline" size={28} color="#1E1E1E" />
            {unreadCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* SEARCH BAR */}
        <TouchableOpacity 
          style={styles.searchContainer}
          onPress={() => navigation.navigate('Busca')} 
        >
          <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
          <Text style={styles.searchPlaceholder}>Buscar produtos, serviços...</Text>
        </TouchableOpacity>

        {/* CATEGORIES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categorias</Text>
          <View style={styles.categoriesContainer}>
            {categories.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.categoryCard,
                  index === 0 && { backgroundColor: '#FF6B6B' },
                  index === 1 && { backgroundColor: '#B5E48C' },
                  index === 2 && { backgroundColor: '#FFC9A9' },
                  index === 3 && { backgroundColor: '#FF6B6B' },
                ]}
              >
                <FontAwesome5
                  name={item.icon}
                  size={22}
                  color="#1E1E1E"
                />
                <Text style={styles.categoryLabel}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* PROMOÇÕES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Promoções Especiais</Text>
          {promotions.map((promo, index) => (
            <View key={promo.id} style={[
              styles.card,
              index === 0 && { borderLeftColor: '#FF6B6B', borderLeftWidth: 4 },
              index === 1 && { borderLeftColor: '#B5E48C', borderLeftWidth: 4 },
              index === 2 && { borderLeftColor: '#FFC9A9', borderLeftWidth: 4 },
            ]}>
              <View style={styles.cardContent}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{promo.title}</Text>
                  <Text style={styles.cardDesc}>{promo.description}</Text>
                </View>
                <View style={[
                  styles.discountTag,
                  index === 0 && { backgroundColor: '#FF6B6B' },
                  index === 1 && { backgroundColor: '#B5E48C' },
                  index === 2 && { backgroundColor: '#FFC9A9' },
                ]}>
                  <Text style={styles.discountText}>{promo.discount}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* PET SITTERS RECOMENDADOS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>PetSitters Recomendados</Text>
            <TouchableOpacity onPress={fetchPetsitters}>
              <Text style={styles.seeAllText}>Atualizar</Text>
            </TouchableOpacity>
          </View>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FF6B6B" />
              <Text style={styles.loadingText}>Carregando petsitters...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity 
                style={styles.retryButton}
                onPress={fetchPetsitters}
              >
                <Text style={styles.retryButtonText}>Tentar Novamente</Text>
              </TouchableOpacity>
            </View>
          ) : petSitters.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="paw-outline" size={48} color="#999" />
              <Text style={styles.emptyText}>Nenhum petsitter disponível</Text>
              <Text style={styles.emptySubtext}>
                Volte em breve para conhecer nossos profissionais
              </Text>
            </View>
          ) : (
            <View style={styles.carouselWrapper}>
              <Carousel
                ref={carouselRef}
                width={screenWidth * 0.75}
                height={280}
                data={petSitters}
                mode="horizontal-stack"
                modeConfig={{
                  snapDirection: 'left',
                  stackInterval: 18,
                  scaleInterval: 0.08,
                }}
                loop={true}
                autoPlay={false}
                panGestureHandlerProps={{
                  activeOffsetX: [-10, 10],
                }}
                renderItem={renderSitterCard}
              />
            </View>
          )}
        </View>


        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Sidebar de Notificações */}
      <NotificationSidebar
        isVisible={notificationsVisible}
        onClose={() => setNotificationsVisible(false)}
        notifications={notifications}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFAF6',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30, 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 25, 
  },
  headerTextContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 12,
  },
  hello: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#1E1E1E',
    textAlign: 'center',
    opacity: 0.7,
    fontWeight: '500',
  },
  bellButton: {
    padding: 8,
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 25,
    shadowColor: '#1E1E1E',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#FFC9A9',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: '#999',
  },
  section: {
    marginBottom: 30,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E1E1E',
  },
  seeAllText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
  },
  categoriesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: 75,
    height: 75,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1E1E1E',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryLabel: {
    fontSize: 12,
    marginTop: 6,
    color: '#1E1E1E',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#fff',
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
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontWeight: '600',
    fontSize: 16,
    color: '#1E1E1E',
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 14,
    color: '#666',
  },
  discountTag: {
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  discountText: {
    color: '#1E1E1E',
    fontWeight: 'bold',
    fontSize: 14,
  },
  carouselWrapper: {
    height: 320,
    width: screenWidth,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10, 
  },
  sitterCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 8,
    height: 260,
    width: screenWidth * 0.75 - 32,
    shadowColor: '#1E1E1E',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#FFC9A9',
  },
  sitterImageContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  placeholderImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#FFC9A9',
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sitterImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#FFC9A9',
  },
  sitterInfo: {
    alignItems: 'center',
  },
  sitterName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1E1E',
    marginBottom: 8,
    textAlign: 'center',
  },
  ratingContainer: {
    alignItems: 'center',
    marginBottom: 8,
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
    color: '#666',
  },
  specialtyContainer: {
    backgroundColor: '#B5E48C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  specialty: {
    fontSize: 12,
    color: '#1E1E1E',
    fontWeight: '600',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  priceLabel: {
    fontSize: 13,
    color: '#666',
    marginLeft: 2,
  },
  contactButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginTop: 8,
  },
  contactButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 12,
  },
  favoriteButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 6,
    backgroundColor: '#FEFAF6',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFC9A9',
  },
 
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 14,
  },
  errorContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 14,
  },
  retryButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: '600',
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  bottomSpacer: {
    height: 30,
  },
  // Styles da Sidebar
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 999,
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: screenWidth * 0.85,
    backgroundColor: '#FFFFFF',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 20,
  },
  sidebarContent: {
    flex: 1,
  },
  sidebarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FEFAF6',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  closeButton: {
    padding: 4,
  },
  closeIcon: {
    fontSize: 24,
    color: '#666666',
    fontWeight: 'bold',
  },
  notificationsList: {
    flex: 1,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#B5E48C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationIconText: {
    fontSize: 16,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 2,
  },
  notificationMessage: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
    lineHeight: 16,
  },
  notificationTime: {
    fontSize: 10,
    color: '#999999',
  },
  unreadDot: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
  },
  emptyNotifications: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
  },
  sidebarFooter: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  footerButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  footerButtonText: {
    fontSize: 14,
    color: '#1E1E1E',
    fontWeight: '500',
    textAlign: 'center',
  },
});