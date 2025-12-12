// src/pages/perfis/PetsitterProfile.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Switch,
  SafeAreaView,
  StatusBar,
  Linking,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../../services/api';

export default function PetsitterProfile({ navigation }) {
  const [usuario, setUsuario] = useState(null);
  const [showDadosModal, setShowDadosModal] = useState(false);
  const [showCodigoModal, setShowCodigoModal] = useState(false);
  const [showPerfilModal, setShowPerfilModal] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [userImage, setUserImage] = useState(null);
  const [avaliacoes, setAvaliacoes] = useState([]);
  
  const [dadosPrivados, setDadosPrivados] = useState({
    cpf_cnpj: '',
    telefone: '',
  });
  
  const [dadosPublicos, setDadosPublicos] = useState({
    nome: '',
    servicos: '',
    cidade: '',
    idade: '',
    experiencias: '',
    formacoes: '',
    disponibilidade: '',
    certificados: '',
    status: 'ativo'
  });

  useEffect(() => {
    carregarUsuarioEAvaliacoes();
    solicitarPermissaoCamera();
  }, []);

  const solicitarPermissaoCamera = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à galeria para adicionar fotos.');
    }
  };

  const carregarUsuarioEAvaliacoes = async () => {
    try {
      setRefreshing(true);
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuario(usuarioObj);
        setUserImage(usuarioObj.foto_perfil || null);

        // Carregar avaliações reais da API
        await carregarAvaliacoes(usuarioObj.id);

        // Preencher formulários com dados existentes
        setDadosPrivados({
          cpf_cnpj: usuarioObj.cpf_cnpj || '',
          telefone: usuarioObj.telefone || '',
        });
        
        setDadosPublicos({
          nome: usuarioObj.nome || '',
          servicos: usuarioObj.servicos_offerecidos || '',
          cidade: usuarioObj.endereco || '',
          idade: usuarioObj.idade || '',
          experiencias: usuarioObj.descricao || '',
          formacoes: usuarioObj.formacoes || '',
          disponibilidade: usuarioObj.disponibilidade || '',
          certificados: usuarioObj.certificados || '',
          status: usuarioObj.status || 'ativo'
        });
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const carregarAvaliacoes = async (petsitterId) => {
    try {
      const response = await api.get(`/avaliacoes/petsitter/${petsitterId}`);
      setAvaliacoes(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar avaliações:', error);
      // Fallback para dados mockados se a API falhar
      setAvaliacoes([
        {
          id: 1,
          nota: 4.5,
          comentario: 'Excelente serviço, muito atencioso!',
          tutor_nome: 'Maria Silva',
          created_at: '2024-01-15'
        },
        {
          id: 2,
          nota: 5.0,
          comentario: 'Meu pet adorou, super recomendo!',
          tutor_nome: 'João Santos',
          created_at: '2024-01-10'
        }
      ]);
    }
  };

  const selecionarImagemUsuario = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setUserImage(result.assets[0].uri);
        // TODO: Implementar upload da imagem para o backend
        const usuarioAtualizado = {
          ...usuario,
          foto_perfil: result.assets[0].uri
        };
        await AsyncStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));
        setUsuario(usuarioAtualizado);
        Alert.alert('Sucesso', 'Foto do perfil atualizada!');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar a imagem');
    }
  };

  const calcularMediaAvaliacoes = () => {
    if (avaliacoes.length === 0) return 0;
    const soma = avaliacoes.reduce((acc, curr) => acc + parseFloat(curr.nota), 0);
    return (soma / avaliacoes.length).toFixed(1);
  };

  const calcularDiasAtivos = () => {
    if (!usuario?.created_at) return 0;
    const dataCadastro = new Date(usuario.created_at);
    const hoje = new Date();
    const diffTime = Math.abs(hoje - dataCadastro);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleSalvarDadosPrivados = async () => {
    setLoading(true);
    try {
      // TODO: Implementar atualização no backend
      const usuarioAtualizado = {
        ...usuario,
        ...dadosPrivados,
        ...dadosPublicos
      };
      
      await AsyncStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));
      setUsuario(usuarioAtualizado);
      
      Alert.alert('Sucesso', 'Dados privados atualizados com sucesso!');
      setShowDadosModal(false);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar os dados');
    } finally {
      setLoading(false);
    }
  };

  const handleSalvarDadosPublicos = async () => {
    setLoading(true);
    try {
      // TODO: Implementar atualização no backend
      const usuarioAtualizado = {
        ...usuario,
        ...dadosPublicos
      };
      
      await AsyncStorage.setItem('usuario', JSON.stringify(usuarioAtualizado));
      setUsuario(usuarioAtualizado);
      
      Alert.alert('Sucesso', 'Perfil público atualizado com sucesso!');
      setShowPerfilModal(false);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar os dados');
    } finally {
      setLoading(false);
    }
  };

  const gerarNovoCodigo = () => {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let novoCodigo = '';
    for (let i = 0; i < 6; i++) {
      novoCodigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    setCodigo(novoCodigo);
    Alert.alert('Código Gerado', `Novo código: ${novoCodigo}`);
  };

  const onRefresh = async () => {
    await carregarUsuarioEAvaliacoes();
  };

  const renderAvaliacao = ({ item }) => (
    <View style={styles.avaliacaoCard}>
      <View style={styles.avaliacaoHeader}>
        <Text style={styles.avaliacaoTutor}>{item.tutor_nome || 'Tutor'}</Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.ratingText}>{item.nota}</Text>
        </View>
      </View>
      {item.comentario && (
        <Text style={styles.avaliacaoComentario}>{item.comentario}</Text>
      )}
      <Text style={styles.avaliacaoData}>
        {new Date(item.created_at).toLocaleDateString('pt-BR')}
      </Text>
    </View>
  );

  if (!usuario) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Carregando perfil...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FEFAF6" />
      
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF6B6B']}
          />
        }
      >
        {/* Header com Foto e Informações Básicas */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            {userImage ? (
              <Image source={{ uri: userImage }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={50} color="#999" />
              </View>
            )}
            <TouchableOpacity 
              style={styles.editPhotoButton}
              onPress={selecionarImagemUsuario}
            >
              <Ionicons name="pencil" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{usuario.nome}</Text>
          <Text style={styles.userCity}>{usuario.endereco || 'Cidade não informada'}</Text>
          <Text style={styles.userBio}>{usuario.descricao || 'Adicione uma bio para seu perfil'}</Text>
        </View>

        {/* Menu de Opções */}
        <View style={styles.menuSection}>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowDadosModal(true)}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="lock-closed" size={24} color="#FF6B6B" />
              <Text style={styles.menuText}>Dados Privados</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowCodigoModal(true)}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="key" size={24} color="#B5E48C" />
              <Text style={styles.menuText}>Códigos</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowPerfilModal(true)}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="eye" size={24} color="#4ECDC4" />
              <Text style={styles.menuText}>Perfil Público</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Visualização do Perfil Público */}
        <View style={styles.publicProfileSection}>
          <Text style={styles.sectionTitle}>Seu Perfil Público</Text>
          
          <View style={styles.profileStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{calcularMediaAvaliacoes()}</Text>
              <Text style={styles.statLabel}>Avaliação</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{avaliacoes.length}</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{calcularDiasAtivos()}</Text>
              <Text style={styles.statLabel}>Dias ativos</Text>
            </View>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.infoTitle}>Tipos de Serviço</Text>
            <Text style={styles.infoText}>
              {usuario.servicos_offerecidos || 'Nenhum serviço cadastrado'}
            </Text>

            <Text style={styles.infoTitle}>Experiências</Text>
            <Text style={styles.infoText}>
              {usuario.descricao || 'Nenhuma experiência cadastrada'}
            </Text>

            <Text style={styles.infoTitle}>Disponibilidade</Text>
            <Text style={styles.infoText}>
              {dadosPublicos.disponibilidade || 'Não definida'}
            </Text>

            {dadosPublicos.certificados && (
              <>
                <Text style={styles.infoTitle}>Certificados</Text>
                <TouchableOpacity onPress={() => Linking.openURL(dadosPublicos.certificados)}>
                  <Text style={styles.linkText}>Acessar certificados</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Lista de Avaliações */}
          {avaliacoes.length > 0 && (
            <View style={styles.avaliacoesSection}>
              <Text style={styles.sectionTitle}>Avaliações Recentes</Text>
              {avaliacoes.slice(0, 3).map((avaliacao) => (
                <View key={avaliacao.id} style={styles.avaliacaoCard}>
                  <View style={styles.avaliacaoHeader}>
                    <Text style={styles.avaliacaoTutor}>{avaliacao.tutor_nome || 'Tutor'}</Text>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={16} color="#FFD700" />
                      <Text style={styles.ratingText}>{avaliacao.nota}</Text>
                    </View>
                  </View>
                  {avaliacao.comentario && (
                    <Text style={styles.avaliacaoComentario}>{avaliacao.comentario}</Text>
                  )}
                  <Text style={styles.avaliacaoData}>
                    {new Date(avaliacao.created_at).toLocaleDateString('pt-BR')}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {avaliacoes.length === 0 && (
            <View style={styles.emptyAvaliacoes}>
              <Ionicons name="star-outline" size={40} color="#DDD" />
              <Text style={styles.emptyText}>Nenhuma avaliação ainda</Text>
              <Text style={styles.emptySubtext}>Suas avaliações aparecerão aqui</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal Dados Privados */}
      <Modal
        visible={showDadosModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDadosModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Dados Privados</Text>
              <TouchableOpacity onPress={() => setShowDadosModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E1E" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>CNPJ/CPF *</Text>
              <TextInput
                style={styles.input}
                value={dadosPrivados.cpf_cnpj}
                onChangeText={(text) => setDadosPrivados(prev => ({ ...prev, cpf_cnpj: text }))}
                placeholder="Digite seu CPF ou CNPJ"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Telefone *</Text>
              <TextInput
                style={styles.input}
                value={dadosPrivados.telefone}
                onChangeText={(text) => setDadosPrivados(prev => ({ ...prev, telefone: text }))}
                placeholder="Digite seu telefone"
                keyboardType="phone-pad"
                editable={!loading}
              />

              <Text style={styles.sectionSubtitle}>Dados do Perfil Público</Text>
              
              <Text style={styles.inputLabel}>Nome Completo *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.nome}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, nome: text }))}
                placeholder="Seu nome completo"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Serviços que Fornece *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.servicos}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, servicos: text }))}
                placeholder="Ex: Passeio, Hospedagem, Creche"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Cidade *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.cidade}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, cidade: text }))}
                placeholder="Sua cidade"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Idade</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.idade}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, idade: text }))}
                placeholder="Sua idade"
                keyboardType="numeric"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Experiências *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={dadosPublicos.experiencias}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, experiencias: text }))}
                placeholder="Conte sobre suas experiências com pets"
                multiline
                numberOfLines={4}
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Formações</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={dadosPublicos.formacoes}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, formacoes: text }))}
                placeholder="Cursos, certificações, formações"
                multiline
                numberOfLines={3}
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Disponibilidade *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.disponibilidade}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, disponibilidade: text }))}
                placeholder="Ex: Segunda a Sexta, 8h-18h"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Links para Certificados</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.certificados}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, certificados: text }))}
                placeholder="Cole os links dos seus certificados"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Status do Perfil</Text>
              <View style={styles.statusContainer}>
                <TouchableOpacity 
                  style={[styles.statusOption, dadosPublicos.status === 'ativo' && styles.statusActive]}
                  onPress={() => setDadosPublicos(prev => ({ ...prev, status: 'ativo' }))}
                  disabled={loading}
                >
                  <Text style={[styles.statusText, dadosPublicos.status === 'ativo' && styles.statusTextActive]}>
                    Ativo
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.statusOption, dadosPublicos.status === 'inativo' && styles.statusActive]}
                  onPress={() => setDadosPublicos(prev => ({ ...prev, status: 'inativo' }))}
                  disabled={loading}
                >
                  <Text style={[styles.statusText, dadosPublicos.status === 'inativo' && styles.statusTextActive]}>
                    Inativo
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowDadosModal(false)}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmButton, loading && styles.buttonDisabled]}
                onPress={handleSalvarDadosPrivados}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.confirmButtonText}>Salvar Dados</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Códigos */}
      <Modal
        visible={showCodigoModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCodigoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Gerar Código</Text>
              <TouchableOpacity onPress={() => setShowCodigoModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E1E" />
              </TouchableOpacity>
            </View>

            <View style={styles.codigoContent}>
              <Text style={styles.codigoText}>
                Código para informar ao usuário após o pagamento correto do serviço agendado.
              </Text>
              
              <View style={styles.codigoDisplay}>
                <Text style={styles.codigoValue}>{codigo || '------'}</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.gerarButton}
                onPress={gerarNovoCodigo}
              >
                <Text style={styles.gerarButtonText}>
                  {codigo ? 'Gerar Novo Código' : 'Gerar Código'}
                </Text>
              </TouchableOpacity>
              
              <Text style={styles.codigoInfo}>
                {codigo 
                  ? 'Compartilhe este código com o cliente após o pagamento. Gere outro para o próximo serviço.'
                  : 'Gere um código de 6 dígitos para o serviço atual.'
                }
              </Text>
              
              <TouchableOpacity 
                style={styles.voltarButton}
                onPress={() => setShowCodigoModal(false)}
              >
                <Text style={styles.voltarButtonText}>Voltar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Perfil Público */}
      <Modal
        visible={showPerfilModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPerfilModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Editar Perfil Público</Text>
              <TouchableOpacity onPress={() => setShowPerfilModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E1E" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Nome Completo *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.nome}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, nome: text }))}
                placeholder="Seu nome completo"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Bio/Descrição *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={dadosPublicos.experiencias}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, experiencias: text }))}
                placeholder="Conte sobre você e sua experiência com pets"
                multiline
                numberOfLines={4}
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Serviços Oferecidos *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.servicos}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, servicos: text }))}
                placeholder="Ex: Passeio, Hospedagem, Creche, Banho"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Cidade *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.cidade}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, cidade: text }))}
                placeholder="Sua cidade"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Experiências Detalhadas</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={dadosPublicos.experiencias}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, experiencias: text }))}
                placeholder="Detalhe suas experiências com diferentes tipos de pets"
                multiline
                numberOfLines={3}
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Formações e Certificações</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={dadosPublicos.formacoes}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, formacoes: text }))}
                placeholder="Cursos, certificações, especializações"
                multiline
                numberOfLines={3}
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Disponibilidade *</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.disponibilidade}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, disponibilidade: text }))}
                placeholder="Ex: Segunda a Sexta, 8h-18h; Finais de semana sob consulta"
                editable={!loading}
              />

              <Text style={styles.inputLabel}>Links para Certificados</Text>
              <TextInput
                style={styles.input}
                value={dadosPublicos.certificados}
                onChangeText={(text) => setDadosPublicos(prev => ({ ...prev, certificados: text }))}
                placeholder="Cole os links dos seus certificados (opcional)"
                editable={!loading}
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowPerfilModal(false)}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmButton, loading && styles.buttonDisabled]}
                onPress={handleSalvarDadosPublicos}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.confirmButtonText}>Salvar Alterações</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: '#FFC9A9',
  },
  avatarPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFC9A9',
  },
  editPhotoButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#FF6B6B',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  userName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 6,
    marginTop: 10,
  },
  userCity: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  userBio: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  menuSection: {
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
    marginLeft: 12,
  },
  publicProfileSection: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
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
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 12,
    marginTop: 20,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  profileInfo: {
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
    marginBottom: 8,
    marginTop: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  linkText: {
    fontSize: 14,
    color: '#4A90E2',
    textDecorationLine: 'underline',
  },
  avaliacoesSection: {
    marginTop: 20,
  },
  avaliacaoCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  avaliacaoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  avaliacaoTutor: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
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
  avaliacaoComentario: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  avaliacaoData: {
    fontSize: 12,
    color: '#999',
  },
  emptyAvaliacoes: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    width: '100%',
    maxHeight: '80%',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  modalForm: {
    maxHeight: 400,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1E1E',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    marginBottom: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  statusContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  statusOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statusActive: {
    backgroundColor: '#B5E48C',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  statusTextActive: {
    color: '#1E1E1E',
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    marginLeft: 8,
  },
  buttonDisabled: {
    backgroundColor: '#CCC',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  codigoContent: {
    alignItems: 'center',
    padding: 10,
  },
  codigoText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  codigoDisplay: {
    backgroundColor: '#F5F5F5',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  codigoValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1E1E',
    letterSpacing: 3,
  },
  gerarButton: {
    backgroundColor: '#B5E48C',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  gerarButtonText: {
    color: '#1E1E1E',
    fontSize: 16,
    fontWeight: '600',
  },
  codigoInfo: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  voltarButton: {
    padding: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  voltarButtonText: {
    color: '#666',
    fontSize: 16,
  },
});

