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
import { api } from '../../services/api';

// Tela de Lista de Conversas
function ConversasList({ onSelectConversa, onNovaConversa }) {
  const [conversas, setConversas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    carregarUsuarioEConversas();
    
    // Atualizar conversas a cada 5 segundos
    const interval = setInterval(() => {
      if (usuario?.id) {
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
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      setLoading(false);
    }
  };

  const carregarConversas = async (usuarioId) => {
    if (!usuarioId) return;
    
    try {
      const response = await api.get(`/chat/conversas/${usuarioId}`);
      const data = response.data;
      
      if (response.status === 200) {
        setConversas(data || []);
      } else {
        console.error('Erro ao carregar conversas:', data?.error);
      }
    } catch (error) {
      console.error('Erro de conexão ao carregar conversas:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (dataString) => {
    if (!dataString) return '';
    
    try {
      const data = new Date(dataString);
      if (isNaN(data.getTime())) return '';
      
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
    } catch (error) {
      console.error('Erro ao formatar data:', error);
      return '';
    }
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
      

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Conversas</Text>
        <TouchableOpacity onPress={onNovaConversa} style={styles.novaConversaButton}>
          <Ionicons name="add" size={28} color="#FF6B6B" />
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
                  {item?.outro_usuario_nome?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                </Text>
              </View>
              <View style={styles.conversaInfo}>
                <View style={styles.conversaHeader}>
                  <Text style={styles.conversaNome}>
                    {item.outro_usuario_nome || 'Usuário'}
                  </Text>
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
          keyExtractor={item => item.conversa_id?.toString() || Math.random().toString()}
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

      const response = await api.get(`/chat/usuarios/${usuarioObj.id}`);
      
      console.log('Status da resposta:', response.status);
      
      const data = response.data;
      
      console.log('Dados recebidos:', data);
      
      if (response.status === 200) {
        if (data.length === 0) {
          console.log('Nenhum usuário encontrado no banco');
          Alert.alert(
            'Nenhum usuário encontrado', 
            'Cadastre outra conta para testar o chat'
          );
        }
        setUsuarios(data || []);
      } else {
        console.error('Erro do servidor:', data?.error);
        Alert.alert('Erro', data?.error || 'Não foi possível carregar os usuários');
      }
    } else {
      console.error('Usuário não encontrado no AsyncStorage');
      Alert.alert('Erro', 'Usuário não autenticado');
      setLoading(false);
    }
  } catch (error) {
    console.error('Erro ao carregar usuários:', error);
    Alert.alert('Erro', 'Erro de conexão com o servidor: ' + (error.message || 'Desconhecido'));
    setLoading(false);
  } finally {
    setLoading(false);
  }
};

  const handleSelectUsuario = async (usuario) => {
    try {
      if (!usuarioAtual?.id || !usuario?.id) {
        Alert.alert('Erro', 'Usuário não encontrado');
        return;
      }

      // Verificar se já existe conversa
      const response = await api.get(
        `/chat/verificar-conversa/${usuarioAtual.id}/${usuario.id}`
      );
      const data = response.data;

      if (response.status === 200) {
        onSelectUsuario({
          conversa_id: data.existe ? data.conversa_id : null,
          outro_usuario_id: usuario.id,
          outro_usuario_nome: usuario.nome,
          outro_usuario_tipo: usuario.tipo,
          conversa_existente: data.existe
        });
      } else {
        Alert.alert('Erro', data?.error || 'Erro ao verificar conversa');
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
                  {item?.nome?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                </Text>
              </View>
              <View style={styles.usuarioInfo}>
                <Text style={styles.usuarioNome}>{item.nome || 'Usuário'}</Text>
                <Text style={styles.usuarioTipo}>
                  {item.tipo === 'profissional' ? 'Profissional' : 'Pessoa Física'}
                </Text>
                <Text style={styles.usuarioEmail}>{item.email || ''}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
          )}
          keyExtractor={item => item?.id?.toString() || Math.random().toString()}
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
    if (conversa) {
      carregarUsuarioEMensagens();
      
      // Polling para novas mensagens a cada 2 segundos
      const interval = setInterval(carregarMensagens, 2000);
      return () => clearInterval(interval);
    }
  }, [conversa?.conversa_id]);

  const carregarUsuarioEMensagens = async () => {
    try {
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuarioAtual(usuarioObj);
        await carregarMensagens(usuarioObj.id);
      } else {
        setLoading(false);
        Alert.alert('Erro', 'Usuário não autenticado');
        onBack();
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      setLoading(false);
    }
  };

  const carregarMensagens = async (usuarioId = usuarioAtual?.id) => {
    if (!usuarioId || !conversa) return;

    try {
      let conversaId = conversa.conversa_id;
      
      // Se não tem conversa_id ainda, verificar se foi criada
      if (!conversaId && conversa.outro_usuario_id) {
        const response = await api.get(
          `/chat/verificar-conversa/${usuarioId}/${conversa.outro_usuario_id}`
        );
        const data = response.data;
        
        if (data.existe) {
          conversaId = data.conversa_id;
        }
      }

      if (conversaId) {
        const response = await api.get(
          `/chat/mensagens/${conversaId}?usuarioAtualId=${usuarioId}`
        );
        const data = response.data;
        
        if (response.status === 200) {
          setMensagens(data || []);
          if (data?.length > 0) {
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
    if (inputText.trim() === '' || !usuarioAtual || !conversa?.outro_usuario_id) {
      return;
    }

    setEnviando(true);

    try {
      const response = await api.post('/chat/enviar-mensagem', {
        remetente_id: usuarioAtual.id,
        destinatario_id: conversa.outro_usuario_id,
        mensagem: inputText.trim()
      });

      // Verifica se a resposta existe
      if (response && response.data) {
        const data = response.data;
        
        // Verifica se a requisição foi bem sucedida (status 200-299)
        if (response.status >= 200 && response.status < 300 && data.mensagem) {
          // Adiciona a mensagem enviada na tela
          setMensagens(prev => [...prev, data.mensagem]);
          setInputText('');

          // Scroll automático para a última mensagem
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 50);
        } else {
          console.warn('Não foi possível enviar a mensagem:', data);
          Alert.alert('Erro', data?.error || 'Não foi possível enviar a mensagem');
        }
      } else {
        console.warn('Resposta inválida do servidor');
        Alert.alert('Erro', 'Resposta inválida do servidor');
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      Alert.alert('Erro', 'Não foi possível enviar a mensagem. Verifique sua conexão.');
    } finally {
      setEnviando(false);
    }
  };

  const formatarHora = (dataString) => {
    if (!dataString) return '';
    
    try {
      const data = new Date(dataString);
      if (isNaN(data.getTime())) return '';
      
      return data.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (error) {
      console.error('Erro ao formatar hora:', error);
      return '';
    }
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

  // Verificar se a conversa existe
  if (!conversa) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.backButton} onPress={onBack}>
              <Ionicons name="arrow-back" size={24} color="#FF6B6B" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Erro</Text>
            <View style={styles.headerIcons} />
          </View>
        </View>
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeText}>Conversa não encontrada</Text>
        </View>
      </SafeAreaView>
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
                {conversa?.outro_usuario_nome?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
              </Text>
            </View>
            <View style={styles.userText}>
              <Text style={styles.userName}>{conversa.outro_usuario_nome || 'Usuário'}</Text>
              <Text style={styles.status}>
                {conversa.outro_usuario_tipo === 'profissional' ? 'Profissional' : 'Online'}
              </Text>
            </View>
          </View>
          <View style={styles.headerIcons} />
        </View>
      </View>

      <View style={styles.chatContainer}>
        {!conversa.conversa_id ? (
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeTitle}>
              Conversa com {conversa.outro_usuario_nome || 'Usuário'}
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
            keyExtractor={item => item?.id?.toString() || Math.random().toString()}
            style={styles.messagesList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.messagesContent}
            ListEmptyComponent={
              <View style={styles.welcomeContainer}>
                <Text style={styles.welcomeText}>
                  Nenhuma mensagem ainda. Envie a primeira mensagem!
                </Text>
              </View>
            }
          />
        )}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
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
      </View>
    </SafeAreaView>
  );
}

// Componente Principal
export default function Chat() {
  const [telaAtual, setTelaAtual] = useState('conversas');
  const [conversaSelecionada, setConversaSelecionada] = useState(null);

  const handleSelectConversa = (conversa) => {
    if (conversa) {
      setConversaSelecionada(conversa);
      setTelaAtual('chat');
    }
  };

  const handleNovaConversa = () => {
    setTelaAtual('nova-conversa');
  };

  const handleSelectUsuario = (conversa) => {
    if (conversa) {
      setConversaSelecionada(conversa);
      setTelaAtual('chat');
    }
  };

  const handleVoltar = () => {
    if (telaAtual === 'chat' || telaAtual === 'nova-conversa') {
      setTelaAtual('conversas');
      setConversaSelecionada(null);
    }
  };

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
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
  },
  listTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  novaConversaButton: {
    padding: 10,
    marginTop: -5,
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
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#DDDDDD',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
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
    fontSize: 22,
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
    paddingBottom: Platform.OS === 'ios' ? 25 : 16,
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