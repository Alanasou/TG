import React, { useState, useEffect, useRef } from 'react';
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
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Tela de Lista de Conversas
function ConversasList({ onSelectConversa, onNovaConversa }) {
  const [conversas, setConversas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    carregarUsuarioEConversas();
    
    // Atualizar conversas a cada 5 segundos
    const interval = setInterval(() => {
      if (usuario) {
        carregarConversas(usuario.id);
      }
    }, 5000);
    
    return () => clearInterval(interval);
  }, [usuario]);

  const carregarUsuarioEConversas = async () => {
    try {
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuario(usuarioObj);
        carregarConversas(usuarioObj.id);
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      setLoading(false);
    }
  };

  const carregarConversas = async (usuarioId) => {
    try {
      const response = await fetch(`http://192.168.0.103:3000/api/chat/conversas/${usuarioId}`);
      const data = await response.json();
      
      if (response.ok) {
        setConversas(data);
      } else {
        console.error('Erro ao carregar conversas:', data.error);
      }
    } catch (error) {
      console.error('Erro de conexão ao carregar conversas:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (dataString) => {
    if (!dataString) return '';
    
    const data = new Date(dataString);
    const agora = new Date();
    const diffMs = agora - data;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Agora';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return data.toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Carregando conversas...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Conversas</Text>
        <TouchableOpacity onPress={onNovaConversa} style={styles.novaConversaButton}>
          <Ionicons name="add" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      {/* Lista de Conversas */}
      {conversas.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubble-outline" size={80} color="#DDD" />
          <Text style={styles.emptyTitle}>Nenhuma conversa</Text>
          <Text style={styles.emptyText}>
            Inicie uma nova conversa para começar a trocar mensagens
          </Text>
          <TouchableOpacity style={styles.emptyButton} onPress={onNovaConversa}>
            <Text style={styles.emptyButtonText}>Nova Conversa</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversas}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.conversaItem}
              onPress={() => onSelectConversa(item)}
            >
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {item.outro_usuario_nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                </Text>
              </View>
              <View style={styles.conversaInfo}>
                <View style={styles.conversaHeader}>
                  <Text style={styles.conversaNome}>{item.outro_usuario_nome}</Text>
                  <Text style={styles.conversaTempo}>
                    {formatarData(item.ultima_mensagem_data)}
                  </Text>
                </View>
                <View style={styles.conversaPreview}>
                  <Text 
                    style={styles.ultimaMensagem}
                    numberOfLines={1}
                  >
                    {item.ultima_mensagem || 'Nenhuma mensagem ainda'}
                  </Text>
                  {item.mensagens_nao_lidas > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{item.mensagens_nao_lidas}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          )}
          keyExtractor={item => item.conversa_id.toString()}
          style={styles.conversasList}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={carregarUsuarioEConversas}
        />
      )}
    </SafeAreaView>
  );
}

// Tela de Nova Conversa
function NovaConversa({ onBack, onSelectUsuario }) {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usuarioAtual, setUsuarioAtual] = useState(null);

  useEffect(() => {
    carregarUsuarios();
  }, []);

const carregarUsuarios = async () => {
  try {
    const usuarioSalvo = await AsyncStorage.getItem('usuario');
    if (usuarioSalvo) {
      const usuarioObj = JSON.parse(usuarioSalvo);
      setUsuarioAtual(usuarioObj);

      console.log('Buscando usuários para ID:', usuarioObj.id);

      const response = await fetch(`http://192.168.0.103:3000/api/chat/usuarios/${usuarioObj.id}`);
      
      console.log('Status da resposta:', response.status);
      
      const data = await response.json();
      
      console.log('Dados recebidos:', data);
      
      if (response.ok) {
        if (data.length === 0) {
          console.log('Nenhum usuário encontrado no banco');
          Alert.alert(
            'Nenhum usuário encontrado', 
            'Cadastre outra conta para testar o chat'
          );
        }
        setUsuarios(data);
      } else {
        console.error('Erro do servidor:', data.error);
        Alert.alert('Erro', data.error || 'Não foi possível carregar os usuários');
      }
    } else {
      console.error('Usuário não encontrado no AsyncStorage');
      Alert.alert('Erro', 'Usuário não autenticado');
    }
  } catch (error) {
    console.error('Erro ao carregar usuários:', error);
    Alert.alert('Erro', 'Erro de conexão com o servidor: ' + error.message);
  } finally {
    setLoading(false);
  }
};

  const handleSelectUsuario = async (usuario) => {
    try {
      // Verificar se já existe conversa
      const response = await fetch(
        `http://192.168.0.103:3000/api/chat/verificar-conversa/${usuarioAtual.id}/${usuario.id}`
      );
      const data = await response.json();

      if (response.ok) {
        onSelectUsuario({
          conversa_id: data.existe ? data.conversa_id : null,
          outro_usuario_id: usuario.id,
          outro_usuario_nome: usuario.nome,
          outro_usuario_tipo: usuario.tipo,
          conversa_existente: data.existe
        });
      } else {
        Alert.alert('Erro', data.error || 'Erro ao verificar conversa');
      }
    } catch (error) {
      console.error('Erro ao verificar conversa:', error);
      Alert.alert('Erro', 'Erro de conexão com o servidor');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color="#FF6B6B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nova Conversa</Text>
          <View style={styles.headerIcons} />
        </View>
      </View>

      {/* Lista de Usuários */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={styles.loadingText}>Carregando usuários...</Text>
        </View>
      ) : (
        <FlatList
          data={usuarios}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.usuarioItem}
              onPress={() => handleSelectUsuario(item)}
            >
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {item.nome.split(' ').map(n => n[0]).join('').toUpperCase()}
                </Text>
              </View>
              <View style={styles.usuarioInfo}>
                <Text style={styles.usuarioNome}>{item.nome}</Text>
                <Text style={styles.usuarioTipo}>
                  {item.tipo === 'profissional' ? 'Profissional' : 'Pessoa Física'}
                </Text>
                <Text style={styles.usuarioEmail}>{item.email}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
          )}
          keyExtractor={item => item.id.toString()}
          style={styles.usuariosList}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

// Tela do Chat Individual
function ChatScreen({ conversa, onBack }) {
  const [mensagens, setMensagens] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [usuarioAtual, setUsuarioAtual] = useState(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    carregarUsuarioEMensagens();
    
    // Polling para novas mensagens a cada 2 segundos
    const interval = setInterval(carregarMensagens, 2000);
    return () => clearInterval(interval);
  }, [conversa.conversa_id]);

  const carregarUsuarioEMensagens = async () => {
    try {
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuarioAtual(usuarioObj);
        await carregarMensagens(usuarioObj.id);
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      setLoading(false);
    }
  };

  const carregarMensagens = async (usuarioId = usuarioAtual?.id) => {
    if (!usuarioId) return;

    try {
      let conversaId = conversa.conversa_id;
      
      // Se não tem conversa_id ainda, verificar se foi criada
      if (!conversaId && conversa.outro_usuario_id) {
        const response = await fetch(
          `http://192.168.0.103:3000/api/chat/verificar-conversa/${usuarioId}/${conversa.outro_usuario_id}`
        );
        const data = await response.json();
        
        if (data.existe) {
          conversaId = data.conversa_id;
          // Atualizar a conversa com o ID
          conversa.conversa_id = conversaId;
        }
      }

      if (conversaId) {
        const response = await fetch(
          `http://192.168.0.103:3000/api/chat/mensagens/${conversaId}?usuarioAtualId=${usuarioId}`
        );
        const data = await response.json();
        
        if (response.ok) {
          setMensagens(data);
          if (data.length > 0) {
            setTimeout(() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
          }
        }
      }
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    } finally {
      setLoading(false);
    }
  };

  const enviarMensagem = async () => {
    if (inputText.trim() === '' || !usuarioAtual || !conversa.outro_usuario_id) return;

    setEnviando(true);

    try {
      const response = await fetch('http://192.168.0.103:3000/api/chat/enviar-mensagem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          remetente_id: usuarioAtual.id,
          destinatario_id: conversa.outro_usuario_id,
          mensagem: inputText.trim()
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMensagens(prev => [...prev, data.mensagem]);
        setInputText('');
        
        // Atualizar conversa_id se for uma nova conversa
        if (data.conversa_id && !conversa.conversa_id) {
          conversa.conversa_id = data.conversa_id;
        }
        
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } else {
        Alert.alert('Erro', data.error || 'Erro ao enviar mensagem');
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      Alert.alert('Erro', 'Erro de conexão com o servidor');
    } finally {
      setEnviando(false);
    }
  };

  const formatarHora = (dataString) => {
    const data = new Date(dataString);
    return data.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const renderMessage = ({ item }) => {
    const isUser = item.remetente_id === usuarioAtual?.id;

    return (
      <View style={[
        styles.messageContainer,
        isUser ? styles.userMessage : styles.otherMessage
      ]}>
        <View style={[
          styles.messageBubble,
          isUser ? styles.userBubble : styles.otherBubble
        ]}>
          <Text style={[
            styles.messageText,
            isUser ? styles.userMessageText : styles.otherMessageText
          ]}>
            {item.mensagem}
          </Text>
          <Text style={[
            styles.timeText,
            isUser ? styles.userTimeText : styles.otherTimeText
          ]}>
            {formatarHora(item.created_at)}
            {isUser && (item.lida ? ' ✓✓' : ' ✓')}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Carregando mensagens...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Ionicons name="arrow-back" size={24} color="#FF6B6B" />
          </TouchableOpacity>
          <View style={styles.userInfo}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {conversa.outro_usuario_nome.split(' ').map(n => n[0]).join('').toUpperCase()}
              </Text>
            </View>
            <View style={styles.userText}>
              <Text style={styles.userName}>{conversa.outro_usuario_nome}</Text>
              <Text style={styles.status}>
                {conversa.outro_usuario_tipo === 'profissional' ? 'Profissional' : 'Online'}
              </Text>
            </View>
          </View>
          <View style={styles.headerIcons} />
        </View>
      </View>

      {/* Chat Messages */}
      <KeyboardAvoidingView 
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        {!conversa.conversa_id ? (
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeTitle}>
              Conversa com {conversa.outro_usuario_nome}
            </Text>
            <Text style={styles.welcomeText}>
              Envie uma mensagem para iniciar a conversa
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={mensagens}
            renderItem={renderMessage}
            keyExtractor={item => item.id.toString()}
            style={styles.messagesList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.messagesContent}
          />
        )}

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Digite sua mensagem..."
              placeholderTextColor="#999999"
              multiline
              maxLength={500}
              editable={!enviando}
            />
            <TouchableOpacity 
              style={[
                styles.sendButton,
                (!inputText.trim() || enviando) && styles.sendButtonDisabled
              ]}
              onPress={enviarMensagem}
              disabled={!inputText.trim() || enviando}
            >
              {enviando ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Ionicons name="send" size={20} color="#FFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Componente Principal
export default function Chat() {
  const [telaAtual, setTelaAtual] = useState('conversas');
  const [conversaSelecionada, setConversaSelecionada] = useState(null);

  const handleSelectConversa = (conversa) => {
    setConversaSelecionada(conversa);
    setTelaAtual('chat');
  };

  const handleNovaConversa = () => {
    setTelaAtual('nova-conversa');
  };

  const handleSelectUsuario = (conversa) => {
    setConversaSelecionada(conversa);
    setTelaAtual('chat');
  };

  const handleVoltar = () => {
    if (telaAtual === 'chat' || telaAtual === 'nova-conversa') {
      setTelaAtual('conversas');
      setConversaSelecionada(null);
    }
  };

  // Renderizar tela atual
  if (telaAtual === 'chat' && conversaSelecionada) {
    return (
      <ChatScreen 
        conversa={conversaSelecionada} 
        onBack={handleVoltar} 
      />
    );
  }

  if (telaAtual === 'nova-conversa') {
    return (
      <NovaConversa 
        onBack={handleVoltar}
        onSelectUsuario={handleSelectUsuario}
      />
    );
  }

  return (
    <ConversasList 
      onSelectConversa={handleSelectConversa}
      onNovaConversa={handleNovaConversa}
    />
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
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  // Styles para Lista de Conversas
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  novaConversaButton: {
    padding: 8,
  },
  conversasList: {
    flex: 1,
  },
  conversaItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#B5E48C',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#1E1E1E',
    fontSize: 16,
    fontWeight: 'bold',
  },
  conversaInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  conversaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conversaNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  conversaTempo: {
    fontSize: 12,
    color: '#666666',
  },
  conversaPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ultimaMensagem: {
    fontSize: 14,
    color: '#666666',
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: '#FF6B6B',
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  emptyButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  // Styles para Nova Conversa
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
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
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    flex: 1,
    textAlign: 'center',
  },
  headerIcons: {
    width: 40,
  },
  usuariosList: {
    flex: 1,
  },
  usuarioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  usuarioInfo: {
    flex: 1,
    marginLeft: 12,
  },
  usuarioNome: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 2,
  },
  usuarioTipo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  usuarioEmail: {
    fontSize: 12,
    color: '#999',
  },
  // Styles para Chat Individual
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userText: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  status: {
    fontSize: 12,
    color: '#B5E48C',
    fontWeight: '500',
  },
  chatContainer: {
    flex: 1,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 12,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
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
    backgroundColor: '#B5E48C',
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  userMessageText: {
    color: '#1E1E1E',
  },
  otherMessageText: {
    color: '#1E1E1E',
  },
  timeText: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.7,
  },
  userTimeText: {
    color: '#666666',
    textAlign: 'right',
  },
  otherTimeText: {
    color: '#666666',
    textAlign: 'left',
  },
  inputContainer: {
    padding: 16,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DDDDDD',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FAFAFA',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
    color: '#1E1E1E',
    marginHorizontal: 4,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  sendButtonDisabled: {
    backgroundColor: '#DDDDDD',
  },
});