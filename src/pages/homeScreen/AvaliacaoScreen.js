import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { api } from '../../services/api';

export default function AvaliacaoScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { agendamento } = route.params || {};
  
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [loading, setLoading] = useState(false);
  const [agendamentoData, setAgendamentoData] = useState(null);

  useEffect(() => {
    if (agendamento) {
      setAgendamentoData(agendamento);
      // Opcional: buscar mais dados do agendamento se necessário
    } else {
      Alert.alert('Erro', 'Dados do agendamento não encontrados');
      navigation.goBack();
    }
  }, [agendamento]);

  const handleEnviarAvaliacao = async () => {
    if (!nota || nota < 1 || nota > 5) {
      Alert.alert('Erro', 'Por favor, selecione uma nota entre 1 e 5 estrelas');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/avaliacoes', {
        agendamento_id: agendamentoData.id,
        nota: nota,
        comentario: comentario.trim()
      });

      if (response.data) {
        Alert.alert(
          'Sucesso!',
          'Avaliação enviada com sucesso!',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.goBack();
                // Se estiver na stack do calendário, pode disparar um evento de atualização
                if (navigation.getParent()) {
                  navigation.getParent().navigate('Calendario');
                }
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Erro ao enviar avaliação:', error);
      Alert.alert(
        'Erro',
        error.response?.data?.error || 'Não foi possível enviar a avaliação. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderEstrelas = () => {
    const estrelas = [];
    for (let i = 1; i <= 5; i++) {
      estrelas.push(
        <TouchableOpacity
          key={i}
          onPress={() => setNota(i)}
          style={styles.estrelaButton}
        >
          <Ionicons
            name={i <= nota ? "star" : "star-outline"}
            size={40}
            color={i <= nota ? "#FFD700" : "#CCC"}
          />
        </TouchableOpacity>
      );
    }
    return estrelas;
  };

  if (!agendamentoData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1E1E1E" />
        </TouchableOpacity>
        <Text style={styles.title}>Avaliar Serviço</Text>
      </View>

      <View style={styles.agendamentoInfo}>
        <Text style={styles.infoTitle}>Agendamento</Text>
        <Text style={styles.infoText}>{agendamentoData.titulo}</Text>
        
        <Text style={styles.infoTitle}>Petsitter</Text>
        <Text style={styles.infoText}>{agendamentoData.petsitter_nome}</Text>
        
        {agendamentoData.data_hora && (
          <>
            <Text style={styles.infoTitle}>Data do Serviço</Text>
            <Text style={styles.infoText}>
              {new Date(agendamentoData.data_hora).toLocaleDateString('pt-BR')}
            </Text>
          </>
        )}
      </View>

      <View style={styles.avaliacaoSection}>
        <Text style={styles.sectionTitle}>Como foi o serviço?</Text>
        
        <View style={styles.estrelasContainer}>
          {renderEstrelas()}
        </View>
        
        <Text style={styles.notaText}>
          {nota > 0 ? `${nota} estrela${nota !== 1 ? 's' : ''}` : 'Selecione uma nota'}
        </Text>
      </View>

      <View style={styles.comentarioSection}>
        <Text style={styles.sectionTitle}>Comentário (opcional)</Text>
        <TextInput
          style={styles.comentarioInput}
          placeholder="Conte como foi sua experiência com o petsitter..."
          multiline
          numberOfLines={5}
          value={comentario}
          onChangeText={setComentario}
        />
        <Text style={styles.comentarioHelper}>
          Seu comentário ajudará outros tutores a escolherem o petsitter ideal.
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.enviarButton, (!nota || loading) && styles.enviarButtonDisabled]}
          onPress={handleEnviarAvaliacao}
          disabled={!nota || loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Text style={styles.enviarButtonText}>Enviar Avaliação</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.cancelarButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelarButtonText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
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
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backButton: {
    marginRight: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  agendamentoInfo: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 16,
    color: '#1E1E1E',
    marginBottom: 8,
  },
  avaliacaoSection: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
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
    marginBottom: 20,
    textAlign: 'center',
  },
  estrelasContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  estrelaButton: {
    padding: 8,
  },
  notaText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  comentarioSection: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  comentarioInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 8,
  },
  comentarioHelper: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  actions: {
    margin: 16,
    marginBottom: 30,
  },
  enviarButton: {
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  enviarButtonDisabled: {
    backgroundColor: '#FFB5B5',
  },
  enviarButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  cancelarButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  cancelarButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
});