// src/pages/perfis/UserProfile.js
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
  FlatList,
  SafeAreaView,
  StatusBar,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../../services/api';

export default function UserProfile({ navigation }) {
  const [usuario, setUsuario] = useState(null);
  const [pets, setPets] = useState([]);
  const [showPetModal, setShowPetModal] = useState(false);
  const [showCodigoModal, setShowCodigoModal] = useState(false);
  const [showDadosModal, setShowDadosModal] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [novoPet, setNovoPet] = useState({
    nome: '',
    raca_tipo: '',
    idade: '',
    descricao: '',
    bravo: false,
    imagem: null
  });
  const [loading, setLoading] = useState(false);
  const [userImage, setUserImage] = useState(null);

  const [dadosPrivados, setDadosPrivados] = useState({
    cpf: '',
    telefone: '',
    email: '',
    endereco: ''
  });

  useEffect(() => {
    carregarUsuarioEPets();
    solicitarPermissaoCamera();
  }, []);

  const solicitarPermissaoCamera = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à galeria para adicionar fotos.');
    }
  };

  
  const carregarUsuarioEPets = async () => {
    try {
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuario(usuarioObj);
        setUserImage(usuarioObj.foto_perfil || null);
        
        setDadosPrivados({
          cpf: usuarioObj.cpf || '',
          telefone: usuarioObj.telefone || '',
          email: usuarioObj.email || '',
          endereco: usuarioObj.endereco || ''
        });

        const petsSalvos = await AsyncStorage.getItem('pets');
        if (petsSalvos) {
          setPets(JSON.parse(petsSalvos));
        } else {
          const petsIniciais = [
            {
              id: 1,
              nome: 'Rex',
              raca_tipo: 'Golden Retriever',
              idade: '3',
              descricao: 'Muito brincalhão e amigável',
              bravo: false,
              imagem: null
            },
            {
              id: 2,
              nome: 'Luna',
              raca_tipo: 'SRD',
              idade: '2',
              descricao: 'Calma e carinhosa',
              bravo: false,
              imagem: null
            }
          ];
          setPets(petsIniciais);
          await AsyncStorage.setItem('pets', JSON.stringify(petsIniciais));
        }
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
    }
  };

const selecionarImagem = async (tipo) => {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: [ImagePicker.MediaType.Images],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;

      if (tipo === 'user') {
        setUserImage(uri);

        // Envia foto para o backend
        await handleUploadUserPhoto(uri);
      }

      if (tipo === 'pet') {
        setNovoPet(prev => ({
          ...prev,
          imagem: uri
        }));
      }
    }
  } catch (error) {
    Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
  }
};


    const handleUploadUserPhoto = async (imageUri) => {
  try {
    const formData = new FormData();
    formData.append("foto", {
      uri: imageUri,
      name: `usuario_${usuario.id}.jpg`,
      type: "image/jpeg",
    });

    const response = await api.post(
      `/usuarios/${usuario.id}/upload-foto`,
      {
          "Content-Type": "multipart/form-data",
        },
    );

    const data = response.data;

    if (data.success) {
      const usuarioAtualizado = {
        ...usuario,
        foto_perfil: data.foto_url,
      };

      setUsuario(usuarioAtualizado);
      await AsyncStorage.setItem("usuario", JSON.stringify(usuarioAtualizado));

      Alert.alert("Sucesso", "Foto de perfil atualizada!");
    }
  } catch (error) {
    console.log(error);
    Alert.alert("Erro", "Não foi possível enviar a foto.");
  }
};


    const handleUploadPetPhoto = async (petId, imageUri) => {
    try {
      const formData = new FormData();
      formData.append("foto", {
        uri: imageUri,
        name: `pet_${petId}.jpg`,
        type: "image/jpeg"
      });

      const response = await api.post(`/pets/${petId}/upload-foto`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const data = response.data;

      if (data.success) {
        // Atualiza no front
        const petsAtualizados = pets.map(p =>
          p.id === petId ? { ...p, imagem: data.foto_url } : p
        );

        setPets(petsAtualizados);
        await AsyncStorage.setItem('pets', JSON.stringify(petsAtualizados));

        Alert.alert("Sucesso", "Foto do pet enviada!");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Falha ao enviar imagem");
    }
  };


const handleAdicionarPet = async () => {
  if (!novoPet.nome.trim()) {
    Alert.alert('Atenção', 'Digite o nome do pet');
    return;
  }

  setLoading(true);

  try {
    // 1️⃣ Enviar dados para o backend
    const response = await api.post("/pets", {
      body: JSON.stringify({
        tutor_id: usuario.id,
        nome: novoPet.nome,
        especie: novoPet.raca_tipo,
        raca: novoPet.raca_tipo,
        idade: novoPet.idade,
        observacoes: novoPet.descricao,
      }),
    });

    const data = response.data;

    if (response.status !== 200) {
      throw new Error(data.error || "Erro ao adicionar pet");
    }

    const petIdCriado = data.id;

    // 2️⃣ Se tiver foto, envia a foto agora
    if (novoPet.imagem) {
      await handleUploadPetPhoto(petIdCriado, novoPet.imagem);
    }

    // 3️⃣ Atualiza lista local
    const novoPetSalvo = {
      ...novoPet,
      id: petIdCriado,
    };

    const novosPets = [...pets, novoPetSalvo];
    setPets(novosPets);
    await AsyncStorage.setItem("pets", JSON.stringify(novosPets));

    Alert.alert("Sucesso", "Pet adicionado com sucesso!");
    setShowPetModal(false);

    // Resetar form
    setNovoPet({
      nome: "",
      raca_tipo: "",
      idade: "",
      descricao: "",
      bravo: false,
      imagem: null,
    });

  } catch (error) {
    Alert.alert("Erro", error.message || "Não foi possível adicionar o pet");
  } finally {
    setLoading(false);
  }
};

  const handleExcluirPet = async (petId) => {
    Alert.alert(
      'Excluir Pet',
      'Tem certeza que deseja excluir este pet?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const novosPets = pets.filter(pet => pet.id !== petId);
            setPets(novosPets);
            await AsyncStorage.setItem('pets', JSON.stringify(novosPets));
            Alert.alert('Sucesso', 'Pet excluído com sucesso');
          }
        }
      ]
    );
  };

  const handleSalvarDadosPrivados = async () => {
    setLoading(true);
    try {
      const usuarioAtualizado = {
        ...usuario,
        ...dadosPrivados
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

  const handleEnviarCodigo = async () => {
    if (!codigo.trim() || codigo.length !== 6) {
      Alert.alert('Atenção', 'Digite um código válido de 6 dígitos');
      return;
    }

    try {
      Alert.alert('Sucesso', 'Código validado com sucesso!');
      setCodigo('');
      setShowCodigoModal(false);
    } catch (error) {
      Alert.alert('Erro', 'Código inválido');
    }
  };

  const renderPetItem = ({ item }) => (
    <View style={styles.petCard}>
      <View style={styles.petHeader}>
        <View style={styles.petInfoLeft}>
          {item.imagem ? (
            <Image source={{ uri: item.imagem }} style={styles.petImage} />
          ) : (
            <View style={styles.petImagePlaceholder}>
              <Ionicons name="paw" size={24} color="#999" />
            </View>
          )}
          <View>
            <Text style={styles.petNome}>{item.nome}</Text>
            <Text style={styles.petIdade}>{item.idade} anos</Text>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleExcluirPet(item.id)}
        >
          <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.petInfo}>
        <Text style={styles.petDetail}>
          <Ionicons name="paw" size={14} color="#666" /> {item.raca_tipo || 'Raça não informada'}
        </Text>
        <Text style={styles.petDetail}>
          <Ionicons name="alert-circle" size={14} color="#666" /> 
          {item.bravo ? ' Bravo' : ' Dócil'}
        </Text>
      </View>
      
      {item.descricao && (
        <Text style={styles.petDescricao}>{item.descricao}</Text>
      )}
    </View>
  );

  if (!usuario) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FEFAF6" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header com Foto e Nome - IMAGEM MAIOR */}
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
              onPress={() => selecionarImagem('user')}
            >
              <Ionicons name="pencil" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{usuario.nome}</Text>
          <Text style={styles.userType}>Tutor</Text>
        </View>

        {/* Seção Perfis de Pet */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Perfis de Pet</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => setShowPetModal(true)}
            >
              <Ionicons name="add" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>

          {pets.length === 0 ? (
            <View style={styles.emptyPets}>
              <Ionicons name="paw-outline" size={50} color="#DDD" />
              <Text style={styles.emptyText}>Nenhum pet cadastrado</Text>
              <Text style={styles.emptySubtext}>
                Adicione seus pets para facilitar os agendamentos
              </Text>
            </View>
          ) : (
            <FlatList
              data={pets}
              renderItem={renderPetItem}
              keyExtractor={item => item.id.toString()}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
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
        </View>
      </ScrollView>

      {/* Modal para Dados Privados */}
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
              <Text style={styles.inputLabel}>CPF</Text>
              <TextInput
                style={styles.input}
                value={dadosPrivados.cpf}
                onChangeText={(text) => setDadosPrivados(prev => ({ ...prev, cpf: text }))}
                placeholder="Digite seu CPF"
                keyboardType="numeric"
              />

              <Text style={styles.inputLabel}>Telefone</Text>
              <TextInput
                style={styles.input}
                value={dadosPrivados.telefone}
                onChangeText={(text) => setDadosPrivados(prev => ({ ...prev, telefone: text }))}
                placeholder="Digite seu telefone"
                keyboardType="phone-pad"
              />

              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={dadosPrivados.email}
                onChangeText={(text) => setDadosPrivados(prev => ({ ...prev, email: text }))}
                placeholder="Digite seu email"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.inputLabel}>Endereço</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={dadosPrivados.endereco}
                onChangeText={(text) => setDadosPrivados(prev => ({ ...prev, endereco: text }))}
                placeholder="Digite seu endereço completo"
                multiline
                numberOfLines={3}
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowDadosModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmButton, loading && styles.buttonDisabled]}
                onPress={handleSalvarDadosPrivados}
                disabled={loading}
              >
                <Text style={styles.confirmButtonText}>
                  {loading ? 'Salvando...' : 'Salvar Dados'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para Adicionar Pet */}
      <Modal
        visible={showPetModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPetModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adicionar Pet</Text>
              <TouchableOpacity onPress={() => setShowPetModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E1E" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              {/* Seção de Foto do Pet */}
              <View style={styles.photoSection}>
                <Text style={styles.inputLabel}>Foto do Pet</Text>
                <TouchableOpacity 
                  style={styles.photoButton}
                  onPress={() => selecionarImagem('pet')}
                >
                  {novoPet.imagem ? (
                    <Image source={{ uri: novoPet.imagem }} style={styles.petPhotoPreview} />
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <Ionicons name="camera" size={30} color="#999" />
                      <Text style={styles.photoText}>Adicionar Foto</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Nome do Pet *</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite o nome do pet"
                value={novoPet.nome}
                onChangeText={(text) => setNovoPet(prev => ({ ...prev, nome: text }))}
              />
              
              <Text style={styles.inputLabel}>Raça/Tipo</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Golden Retriever, SRD, etc."
                value={novoPet.raca_tipo}
                onChangeText={(text) => setNovoPet(prev => ({ ...prev, raca_tipo: text }))}
              />
              
              <Text style={styles.inputLabel}>Idade (anos)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 3"
                keyboardType="numeric"
                value={novoPet.idade}
                onChangeText={(text) => setNovoPet(prev => ({ ...prev, idade: text }))}
              />
              
              <Text style={styles.inputLabel}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Conte um pouco sobre a personalidade do seu pet..."
                multiline
                numberOfLines={3}
                value={novoPet.descricao}
                onChangeText={(text) => setNovoPet(prev => ({ ...prev, descricao: text }))}
              />
              
              <TouchableOpacity 
                style={styles.checkboxContainer}
                onPress={() => setNovoPet(prev => ({ ...prev, bravo: !prev.bravo }))}
              >
                <View style={[styles.checkbox, novoPet.bravo && styles.checkboxSelected]}>
                  {novoPet.bravo && <Ionicons name="checkmark" size={16} color="#FFF" />}
                </View>
                <Text style={styles.checkboxLabel}>Pet é bravo/reativo</Text>
              </TouchableOpacity>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowPetModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmButton, loading && styles.buttonDisabled]}
                onPress={handleAdicionarPet}
                disabled={loading}
              >
                <Text style={styles.confirmButtonText}>
                  {loading ? 'Salvando...' : 'Adicionar Pet'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para Códigos */}
      <Modal
        visible={showCodigoModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCodigoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Validar Código</Text>
              <TouchableOpacity onPress={() => setShowCodigoModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E1E" />
              </TouchableOpacity>
            </View>

            <View style={styles.codigoContent}>
              <Text style={styles.codigoText}>
                Coloque aqui o código que o profissional petsitter fornecer após você realizar o pagamento do serviço agendado
              </Text>
              
              <TextInput
                style={styles.codigoInput}
                placeholder="Código de 6 dígitos"
                value={codigo}
                onChangeText={setCodigo}
                maxLength={6}
                autoCapitalize="characters"
                textAlign="center"
              />
              
              <TouchableOpacity 
                style={styles.enviarButton}
                onPress={handleEnviarCodigo}
              >
                <Text style={styles.enviarButtonText}>Validar Código</Text>
              </TouchableOpacity>
              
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
  userType: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  addButton: {
    backgroundColor: '#FF6B6B',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyPets: {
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
    lineHeight: 20,
  },
  petCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  petHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  petInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  petImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  petImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  petNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  petIdade: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  deleteButton: {
    padding: 8,
  },
  petInfo: {
    marginBottom: 8,
  },
  petDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  petDescricao: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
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
  photoSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  photoButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DDD',
    borderStyle: 'dashed',
  },
  petPhotoPreview: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoPlaceholder: {
    alignItems: 'center',
  },
  photoText: {
    marginTop: 8,
    color: '#666',
    fontSize: 14,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#DDD',
    borderRadius: 4,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#1E1E1E',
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
  codigoInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    backgroundColor: '#FAFAFA',
    marginBottom: 20,
    width: '100%',
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  enviarButton: {
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  enviarButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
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