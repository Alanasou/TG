import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../services/api';

export default function AvaliarModal({ visible, onClose, agendamento, onAvaliacaoSucesso }) {
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleAvaliar = async () => {
    if (nota === 0) {
      Alert.alert('Atenção', 'Por favor, selecione uma nota');
      return;
    }

    if (!agendamento) {
      Alert.alert('Erro', 'Agendamento não encontrado');
      return;
    }

    setEnviando(true);
    try {
      const response = await api.post('/avaliacoes', {
        agendamento_id: agendamento.id,
        nota: nota,
        comentario: comentario.trim()
      });

      if (response.data) {
        Alert.alert('Sucesso', 'Avaliação enviada com sucesso!');
        setNota(0);
        setComentario('');
        onAvaliacaoSucesso();
        onClose();
      }
    } catch (error) {
      console.error('Erro ao enviar avaliação:', error);
      Alert.alert('Erro', error.response?.data?.error || 'Erro ao enviar avaliação');
    } finally {
      setEnviando(false);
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
            size={32}
            color={i <= nota ? "#FFD700" : "#DDD"}
          />
        </TouchableOpacity>
      );
    }
    return estrelas;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Avaliar Serviço</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#1E1E1E" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            {agendamento && (
              <View style={styles.agendamentoInfo}>
                <Text style={styles.infoTitle}>Serviço: {agendamento.titulo}</Text>
                <Text style={styles.infoText}>
                  Petsitter: {agendamento.petsitter_nome}
                </Text>
              </View>
            )}

            <Text style={styles.sectionTitle}>Como foi o serviço?</Text>
            
            <View style={styles.estrelasContainer}>
              {renderEstrelas()}
            </View>
            
            <Text style={styles.notaText}>
              {nota > 0 ? `${nota} estrela${nota > 1 ? 's' : ''}` : 'Selecione uma nota'}
            </Text>

            <Text style={styles.sectionTitle}>Comentário (opcional)</Text>
            <TextInput
              style={styles.comentarioInput}
              placeholder="Conte como foi a experiência com o petsitter..."
              multiline
              numberOfLines={4}
              value={comentario}
              onChangeText={setComentario}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={onClose}
              disabled={enviando}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.confirmButton, enviando && styles.buttonDisabled]}
              onPress={handleAvaliar}
              disabled={enviando || nota === 0}
            >
              <Text style={styles.confirmButtonText}>
                {enviando ? 'Enviando...' : 'Enviar Avaliação'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
  modalBody: {
    maxHeight: 400,
  },
  agendamentoInfo: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
    marginBottom: 12,
    marginTop: 8,
  },
  estrelasContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
  },
  estrelaButton: {
    padding: 8,
  },
  notaText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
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
});