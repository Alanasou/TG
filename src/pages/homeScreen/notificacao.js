import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StatusBar,
  Animated,
  PanResponder,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Componente da Sidebar de Notificações
function NotificationSidebar({ isVisible, onClose, notifications }) {
  const [pan] = useState(new Animated.Value(SCREEN_WIDTH));

  React.useEffect(() => {
    if (isVisible) {
      Animated.timing(pan, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(pan, {
        toValue: SCREEN_WIDTH,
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
      if (gestureState.dx > SCREEN_WIDTH / 3) {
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

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'message':
        return 'chatbubble-outline';
      case 'system':
        return 'settings-outline';
      case 'alert':
        return 'alert-circle-outline';
      default:
        return 'notifications-outline';
    }
  };

  const renderNotification = ({ item }) => (
    <TouchableOpacity style={styles.notificationItem}>
      <View style={styles.notificationIcon}>
        <Ionicons 
          name={getNotificationIcon(item.type)} 
          size={20} 
          color="#1E1E1E" 
        />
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
          {/* Header da Sidebar */}
          <View style={styles.sidebarHeader}>
            <Text style={styles.sidebarTitle}>Notificações</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666666" />
            </TouchableOpacity>
          </View>

          {/* Lista de Notificações */}
          <FlatList
            data={notifications}
            renderItem={renderNotification}
            keyExtractor={item => item.id}
            style={styles.notificationsList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyNotifications}>
                <Ionicons name="notifications-off-outline" size={48} color="#999999" />
                <Text style={styles.emptyText}>Nenhuma notificação</Text>
                <Text style={styles.emptySubtext}>Novas notificações aparecerão aqui</Text>
              </View>
            }
          />

          {/* Footer com ações */}
          <View style={styles.sidebarFooter}>
            <TouchableOpacity style={styles.footerButton}>
              <Ionicons name="checkmark-done-outline" size={16} color="#1E1E1E" style={styles.footerIcon} />
              <Text style={styles.footerButtonText}>Marcar todas como lidas</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.footerButton}>
              <Ionicons name="trash-outline" size={16} color="#1E1E1E" style={styles.footerIcon} />
              <Text style={styles.footerButtonText}>Limpar todas</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>
    </>
  );
}

// Exemplo de como integrar na tela principal
export default function MainScreen() {
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [notifications] = useState([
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
    {
      id: '4',
      type: 'message',
      title: 'Novo contato',
      message: 'João Santos começou a te seguir',
      time: '2 dias atrás',
      unread: false
    }
  ]);

  // No header da sua tela principal, adicione o ícone de sino:
  const renderHeader = () => (
    <View style={styles.mainHeader}>
      <Text style={styles.mainTitle}>Tela Principal</Text>
      <TouchableOpacity 
        style={styles.bellButton}
        onPress={() => setNotificationsVisible(true)}
      >
        <Ionicons name="notifications-outline" size={24} color="#1E1E1E" />
        {/* Badge de notificações não lidas */}
        <View style={styles.bellBadge}>
          <Text style={styles.bellBadgeText}>
            {notifications.filter(n => n.unread).length}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FEFAF6" />
      
      {renderHeader()}
      
      <View style={styles.mainContent}>
        <Text>Conteúdo da tela principal</Text>
        {/* Seu conteúdo principal aqui */}
      </View>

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
  mainContainer: {
    flex: 1,
    backgroundColor: '#FEFAF6',
  },
  mainHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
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
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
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
    width: SCREEN_WIDTH * 0.85,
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
  emptyText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 16,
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  footerIcon: {
    marginRight: 8,
  },
  footerButtonText: {
    fontSize: 14,
    color: '#1E1E1E',
    fontWeight: '500',
  },
});