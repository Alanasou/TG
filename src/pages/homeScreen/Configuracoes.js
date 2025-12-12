import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';

export default function Configuracoes({ navigation }) {
  const [usuario, setUsuario] = useState(null);
  const [notifications, setNotifications] = useState(true);
  const [promoNotifications, setPromoNotifications] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    carregarUsuario();
  }, []);

  const carregarUsuario = async () => {
    try {
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuario(usuarioObj);
        await carregarConfiguracoes(usuarioObj.id);
      } else {
        Alert.alert('Erro', 'Usuário não autenticado');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados do usuário');
      setLoading(false);
    }
  };

  const carregarConfiguracoes = async (usuarioId) => {
    try {
      setLoading(true);
      
      console.log(`Buscando configurações para usuário ${usuarioId}...`);
      
      // GET /api/configuracoes/:usuarioId
      const response = await api.get(`/configuracoes/${usuarioId}`);
      
      console.log('Resposta da API:', response.data);
      
      if (response.status === 200 && response.data) {
        const data = response.data;
        
        // Se as configurações vierem como 0 ou 1 (inteiros), converta para boolean
        setNotifications(data.notificacoes_push === 1 || data.notificacoes_push === true);
        setPromoNotifications(data.promocoes_ofertas === 1 || data.promocoes_ofertas === true);
        
        console.log('Configurações carregadas:', {
          notificacoes_push: data.notificacoes_push,
          promocoes_ofertas: data.promocoes_ofertas
        });
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      console.log('Detalhes do erro:', {
        status: error.response?.status,
        data: error.response?.data
      });
      
      // Usar valores padrão se não conseguir carregar
      Alert.alert(
        'Aviso', 
        'Não foi possível carregar as configurações. Usando valores padrão.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const salvarConfiguracoes = async () => {
    if (!usuario) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    setSaving(true);
    try {
      console.log('Salvando configurações:', {
        usuario_id: usuario.id,
        notificacoes_push: notifications,
        promocoes_ofertas: promoNotifications
      });
      
      // Converter boolean para 1/0 para o banco (se necessário)
      const notificacoesValue = notifications ? 1 : 0;
      const promocoesValue = promoNotifications ? 1 : 0;
      
      // PUT /api/configuracoes/:usuarioId
      const response = await api.put(`/configuracoes/${usuario.id}`, {
        notificacoes_push: notificacoesValue,
        promocoes_ofertas: promocoesValue
      });
      
      console.log('Resposta do salvamento:', response.data);
      
      if (response.status === 200) {
        Alert.alert('Sucesso', 'Configurações salvas com sucesso!');
      } else {
        Alert.alert('Erro', response.data?.error || 'Erro ao salvar configurações');
      }
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      console.log('Detalhes do erro:', {
        status: error.response?.status,
        data: error.response?.data,
        config: error.config
      });
      
      if (error.response?.status === 404) {
        Alert.alert(
          'Erro', 
          'Rota não encontrada. Verifique se o backend está rodando corretamente.'
        );
      } else if (error.response?.status === 500) {
        Alert.alert(
          'Erro do Servidor', 
          'Erro interno no servidor. Tente novamente mais tarde.'
        );
      } else if (error.message.includes('Network Error')) {
        Alert.alert(
          'Erro de Conexão', 
          'Verifique sua conexão com a internet e tente novamente.'
        );
      } else {
        Alert.alert('Erro', 'Não foi possível salvar as configurações');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!usuario) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      Alert.alert('Atenção', 'Preencha todos os campos');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      Alert.alert('Erro', 'As senhas não coincidem');
      return;
    }

    if (novaSenha.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setSaving(true);
    try {
      console.log('Alterando senha para usuário:', usuario.id);
      
      // PUT /api/configuracoes/:usuarioId/alterar-senha
      const response = await api.put(`/configuracoes/${usuario.id}/alterar-senha`, {
        senha_atual: senhaAtual,
        nova_senha: novaSenha,
        confirmar_senha: confirmarSenha
      });

      console.log('Resposta da alteração de senha:', response.data);

      if (response.status === 200) {
        Alert.alert('Sucesso', 'Senha alterada com sucesso!');
        setSenhaAtual('');
        setNovaSenha('');
        setConfirmarSenha('');
      } else {
        Alert.alert('Erro', response.data?.error || 'Erro ao alterar senha');
      }
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      console.log('Detalhes do erro:', error.response?.data);
      
      if (error.response?.status === 400) {
        Alert.alert('Erro', error.response.data?.error || 'Dados inválidos');
      } else if (error.response?.status === 401) {
        Alert.alert('Erro', 'Senha atual incorreta');
      } else if (error.response?.status === 404) {
        Alert.alert('Erro', 'Usuário não encontrado');
      } else {
        Alert.alert('Erro', 'Erro de conexão com o servidor');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!usuario) {
      Alert.alert('Erro', 'Usuário não encontrado');
      return;
    }

    if (!deletePassword) {
      Alert.alert('Atenção', 'Digite sua senha para confirmar');
      return;
    }

    setSaving(true);
    try {
      console.log('Excluindo conta do usuário:', usuario.id);
      
      // DELETE /api/configuracoes/:usuarioId
      const response = await api.delete(`/configuracoes/${usuario.id}`, {
        data: { senha: deletePassword }
      });

      console.log('Resposta da exclusão:', response.data);

      if (response.status === 200) {
        Alert.alert('Conta Excluída', 'Sua conta foi excluída com sucesso', [
          {
            text: 'OK',
            onPress: async () => {
              try {
                // Limpar todos os dados do usuário
                await AsyncStorage.removeItem('usuario');
                await AsyncStorage.removeItem('token');
                
                // Navegar para tela de login
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                });
              } catch (logoutError) {
                console.error('Erro ao fazer logout:', logoutError);
                navigation.navigate('Login');
              }
            }
          }
        ]);
      } else {
        Alert.alert('Erro', response.data?.error || 'Erro ao excluir conta');
      }
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
      console.log('Detalhes do erro:', error.response?.data);
      
      if (error.response?.status === 401) {
        Alert.alert('Erro', 'Senha incorreta');
      } else if (error.response?.status === 404) {
        Alert.alert('Erro', 'Usuário não encontrado');
      } else {
        Alert.alert('Erro', 'Erro de conexão com o servidor');
      }
    } finally {
      setSaving(false);
      setShowDeleteModal(false);
      setDeletePassword('');
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Excluir Conta',
      'Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => setShowDeleteModal(true)
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Carregando configurações...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Configurações</Text>
        <Text style={styles.subtitle}>Gerencie suas preferências</Text>
      </View>

      {/* Alterar Senha */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alterar Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="Senha atual"
          secureTextEntry
          value={senhaAtual}
          onChangeText={setSenhaAtual}
          editable={!saving}
        />
        <TextInput
          style={styles.input}
          placeholder="Nova senha (mínimo 6 caracteres)"
          secureTextEntry
          value={novaSenha}
          onChangeText={setNovaSenha}
          editable={!saving}
        />
        <TextInput
          style={styles.input}
          placeholder="Confirmar nova senha"
          secureTextEntry
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          editable={!saving}
        />
        <TouchableOpacity 
          style={[styles.changePasswordButton, saving && styles.buttonDisabled]} 
          onPress={handleChangePassword}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#1E1E1E" />
          ) : (
            <Text style={styles.changePasswordText}>Alterar Senha</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Notificações */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notificações</Text>
        
        <View style={styles.switchRow}>
          <View style={styles.switchLabelContainer}>
            <Text style={styles.switchLabel}>Notificações Push</Text>
            <Text style={styles.switchDescription}>Receber notificações de mensagens e agendamentos</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#767577', true: '#B5E48C' }}
            thumbColor={notifications ? '#FF6B6B' : '#f4f3f4'}
            disabled={saving}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchLabelContainer}>
            <Text style={styles.switchLabel}>Promoções e Ofertas</Text>
            <Text style={styles.switchDescription}>Receber ofertas especiais e novidades</Text>
          </View>
          <Switch
            value={promoNotifications}
            onValueChange={setPromoNotifications}
            trackColor={{ false: '#767577', true: '#B5E48C' }}
            thumbColor={promoNotifications ? '#FF6B6B' : '#f4f3f4'}
            disabled={saving}
          />
        </View>
      </View>

      {/* Excluir Conta */}
      <View style={styles.section}>
        <TouchableOpacity 
          style={[styles.deleteButton, saving && styles.buttonDisabled]} 
          onPress={confirmDelete}
          disabled={saving}
        >
          <Ionicons name="trash-outline" size={20} color="#FFF" />
          <Text style={styles.deleteButtonText}>Excluir Conta</Text>
        </TouchableOpacity>
      </View>

      {/* Salvar Configurações */}
      <TouchableOpacity 
        style={[styles.saveButton, saving && styles.buttonDisabled]} 
        onPress={salvarConfiguracoes}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator size="small" color="#1E1E1E" />
        ) : (
          <Text style={styles.saveButtonText}>Salvar Configurações</Text>
        )}
      </TouchableOpacity>

      {/* Modal para confirmar exclusão */}
      <Modal
        visible={showDeleteModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => !saving && setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirmar Exclusão</Text>
            <Text style={styles.modalText}>
              Digite sua senha para confirmar a exclusão da conta:
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Sua senha"
              secureTextEntry
              value={deletePassword}
              onChangeText={setDeletePassword}
              editable={!saving}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalCancelButton, saving && styles.buttonDisabled]}
                onPress={() => setShowDeleteModal(false)}
                disabled={saving}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalConfirmButton, saving && styles.buttonDisabled]}
                onPress={handleDeleteAccount}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.modalConfirmText}>Excluir</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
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
    backgroundColor: '#FEFAF6',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1E1E',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  changePasswordButton: {
    backgroundColor: '#FFC9A9',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  changePasswordText: {
    color: '#1E1E1E',
    fontWeight: '600',
    fontSize: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  switchLabelContainer: {
    flex: 1,
    marginRight: 16,
  },
  switchLabel: {
    fontSize: 16,
    color: '#1E1E1E',
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 12,
  },
  deleteButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  saveButton: {
    backgroundColor: '#B5E48C',
    marginHorizontal: 16,
    marginBottom: 30,
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#1E1E1E',
    fontWeight: 'bold',
    fontSize: 18,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1E1E1E',
    textAlign: 'center',
  },
  modalText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalCancelButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  modalCancelText: {
    color: '#666',
    fontWeight: '600',
  },
  modalConfirmButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#FF6B6B',
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  modalConfirmText: {
    color: '#FFF',
    fontWeight: '600',
  },
});