import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
} from 'react-native';

// Tela de Lista de Chats
function ChatList({ onSelectChat }) {
  const [chats, setChats] = useState([
    {
      id: '1',
      name: 'Suporte Técnico',
      lastMessage: 'Olá! Como posso ajudar?',
      time: '10:00',
      unread: 2,
    },
    {
      id: '2',
      name: 'Maria Silva',
      lastMessage: 'Você viu o novo design?',
      time: '09:30',
      unread: 0,
    },
    {
      id: '3',
      name: 'João Santos',
      lastMessage: 'Reunião amanhã às 10h',
      time: 'Ontem',
      unread: 1,
    },
    {
      id: '4',
      name: 'Ana Costa',
      lastMessage: 'Obrigada pela ajuda!',
      time: 'Ontem',
      unread: 0,
    }
  ]);

  const handleSelectChat = (chat) => {
    // Remove a badge de mensagens não lidas ao entrar no chat
    const updatedChats = chats.map(c => 
      c.id === chat.id ? { ...c, unread: 0 } : c
    );
    setChats(updatedChats);
    onSelectChat(chat);
  };

  const renderChatItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.chatItem}
      onPress={() => handleSelectChat(item)}
    >
      <View style={styles.avatarPlaceholder}>
        <Text style={styles.avatarText}>
          {item.name.split(' ').map(n => n[0]).join('').toUpperCase()}
        </Text>
      </View>
      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName}>{item.name}</Text>
          <Text style={styles.chatTime}>{item.time}</Text>
        </View>
        <View style={styles.chatPreview}>
          <Text 
            style={styles.lastMessage}
            numberOfLines={1}
          >
            {item.lastMessage}
          </Text>
          {item.unread > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Chats</Text>
      </View>

      {/* Lista de Chats */}
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={item => item.id}
        style={styles.chatList}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

// Tela do Chat Individual
function ChatScreen({ chat, onBack }) {
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Olá! Como posso ajudar?',
      time: '10:00',
      isUser: false,
    },
    {
      id: '2',
      text: 'Oi, gostaria de saber mais sobre os serviços...',
      time: '10:01',
      isUser: true,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);

  const sendMessage = () => {
    if (inputText.trim() === '') return;

    const newMessage = {
      id: Date.now().toString(),
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isUser: true,
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');

    // Simular resposta automática após 1 segundo
    setTimeout(() => {
      const botResponse = {
        id: Date.now().toString(),
        text: 'Entendi sua mensagem! Em que mais posso ajudar?',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUser: false,
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1000);
  };

  const sendPhoto = () => {
    // Simular envio de foto
    const photoMessage = {
      id: Date.now().toString(),
      text: '📷 Foto enviada',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isUser: true,
      isPhoto: true
    };

    setMessages(prev => [...prev, photoMessage]);

    // Simular resposta automática após 1 segundo
    setTimeout(() => {
      const botResponse = {
        id: Date.now().toString(),
        text: 'Foto recebida! Obrigado.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUser: false,
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1000);
  };

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const renderMessage = ({ item }) => (
    <View style={[
      styles.messageContainer,
      item.isUser ? styles.userMessage : styles.otherMessage
    ]}>
      <View style={[
        styles.messageBubble,
        item.isUser ? styles.userBubble : styles.otherBubble,
        item.isPhoto && styles.photoBubble
      ]}>
        <Text style={[
          styles.messageText,
          item.isUser ? styles.userMessageText : styles.otherMessageText,
          item.isPhoto && styles.photoMessageText
        ]}>
          {item.text}
        </Text>
        <Text style={[
          styles.timeText,
          item.isUser ? styles.userTimeText : styles.otherTimeText
        ]}>
          {item.time}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.userInfo}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {chat.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </Text>
            </View>
            <View style={styles.userText}>
              <Text style={styles.userName}>{chat.name}</Text>
              <Text style={styles.status}>Online</Text>
            </View>
          </View>
          <View style={styles.headerIcons}>
            {/* Espaço para ícones adicionais se necessário */}
          </View>
        </View>
      </View>

      {/* Chat Messages */}
      <KeyboardAvoidingView 
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          style={styles.messagesList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messagesContent}
        />

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TouchableOpacity 
              style={styles.attachButton}
              onPress={sendPhoto}
            >
              <Text style={styles.attachIcon}>📎</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Digite sua mensagem..."
              placeholderTextColor="#999999"
              multiline
              maxLength={500}
            />
            <TouchableOpacity 
              style={[
                styles.sendButton,
                !inputText.trim() && styles.sendButtonDisabled
              ]}
              onPress={sendMessage}
              disabled={!inputText.trim()}
            >
              <Text style={styles.sendButtonText}>➤</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Componente Principal
export default function Chat() {
  const [selectedChat, setSelectedChat] = useState(null);

  if (selectedChat) {
    return (
      <ChatScreen 
        chat={selectedChat} 
        onBack={() => setSelectedChat(null)} 
      />
    );
  }

  return <ChatList onSelectChat={setSelectedChat} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFAF6', // --background
  },
  // Styles para Lista de Chats
  listHeader: {
    backgroundColor: '#FFFFFF', // --surface
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD', // --border
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E', // --text-primary
    textAlign: 'center',
  },
  chatList: {
    flex: 1,
  },
  chatItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF', // --surface
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0', // --border-light
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#B5E48C', // --primary
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#1E1E1E', // --text-primary
    fontSize: 16,
    fontWeight: 'bold',
  },
  chatInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E', // --text-primary
  },
  chatTime: {
    fontSize: 12,
    color: '#666666', // --text-secondary
  },
  chatPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666666', // --text-secondary
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: '#FF6B6B', // --secondary
    borderRadius: 12,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Styles para Chat Individual
  header: {
    backgroundColor: '#FFFFFF', // --surface
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD', // --border
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  backIcon: {
    fontSize: 20,
    color: '#B5E48C', // --primary
    fontWeight: 'bold',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userText: {
    flexDirection: 'column',
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E', // --text-primary
  },
  status: {
    fontSize: 12,
    color: '#B5E48C', // --primary (para status online)
    fontWeight: '500',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    marginBottom: 16,
    flexDirection: 'row',
  },
  userMessage: {
    justifyContent: 'flex-end',
  },
  otherMessage: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 18,
    marginBottom: 4,
  },
  userBubble: {
    backgroundColor: '#B5E48C', // --primary
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#FFFFFF', // --surface
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0', // --border-light
  },
  photoBubble: {
    backgroundColor: '#FFC9A9', // --accent
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  userMessageText: {
    color: '#1E1E1E', // --text-primary
  },
  otherMessageText: {
    color: '#1E1E1E', // --text-primary
  },
  photoMessageText: {
    color: '#1E1E1E', // --text-primary
    fontWeight: '500',
  },
  timeText: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.7,
  },
  userTimeText: {
    color: '#666666', // --text-secondary
    textAlign: 'right',
  },
  otherTimeText: {
    color: '#666666', // --text-secondary
    textAlign: 'left',
  },
  inputContainer: {
    padding: 16,
    paddingTop: 8,
    backgroundColor: '#FFFFFF', // --surface
    borderTopWidth: 1,
    borderTopColor: '#DDDDDD', // --border
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FAFAFA', // --input-bg
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD', // --border
  },
  attachButton: {
    padding: 8,
    marginRight: 4,
  },
  attachIcon: {
    fontSize: 20,
    color: '#666666', // --text-secondary
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
    color: '#1E1E1E', // --text-primary
    marginHorizontal: 4,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#B5E48C', // --primary
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  sendButtonDisabled: {
    backgroundColor: '#DDDDDD', // --border
  },
  sendButtonText: {
    color: '#1E1E1E', // --text-primary
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 2,
  },
});