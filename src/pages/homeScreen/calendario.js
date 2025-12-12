import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';

// Configuração do calendário em português
LocaleConfig.locales['pt'] = {
  monthNames: [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ],
  monthNamesShort: [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ],
  dayNames: [
    'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
  ],
  dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  today: 'Hoje'
};
LocaleConfig.defaultLocale = 'pt';

export default function Calendario() {
  const navigation = useNavigation();
  const [selectedDate, setSelectedDate] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [appointments, setAppointments] = useState({});
  
  // Estado para novo agendamento
  const [newAppointment, setNewAppointment] = useState({
    tutor_id: '',
    petsitter_id: '',
    titulo: '',
    data_hora: '',
    duracao: 60,
    observacoes: '',
    valor: '',
    time: ''
  });

  // Dados disponíveis
  const [usuario, setUsuario] = useState(null);
  const [petsitters, setPetsitters] = useState([]);

  // Horários disponíveis
  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '14:00', 
    '15:00', '16:00', '17:00', '18:00'
  ];

  // Status disponíveis para alteração
  const statusOptions = [
    { value: 'agendado', label: 'Agendado', color: '#FFC9A9' },
    { value: 'confirmado', label: 'Confirmado', color: '#A9D6FF' },
    { value: 'em_andamento', label: 'Em Andamento', color: '#4A90E2' },
    { value: 'concluido', label: 'Concluído', color: '#B5E48C' },
    { value: 'cancelado', label: 'Cancelado', color: '#FF6B6B' },
  ];

  useEffect(() => {
    carregarUsuarioEDados();
  }, []);

  const carregarUsuarioEDados = async () => {
    try {
      const usuarioSalvo = await AsyncStorage.getItem('usuario');
      if (usuarioSalvo) {
        const usuarioObj = JSON.parse(usuarioSalvo);
        setUsuario(usuarioObj);
        await carregarPetsitters();
        await carregarAgendamentos(usuarioObj.id);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const carregarPetsitters = async () => {
    try {
      const response = await api.get('/petsitters');
      const data = response.data || [];
      
      const formattedPetsitters = data.map(sitter => ({
        id: sitter.id || sitter.usuario_id,
        name: sitter.nome || sitter.name || 'Nome não disponível',
        ...sitter
      }));
      
      setPetsitters(formattedPetsitters);
    } catch (error) {
      console.error('Erro ao carregar petsitters:', error);
      Alert.alert('Erro', 'Não foi possível carregar os petsitters');
      setPetsitters([]);
    }
  };

  const carregarAgendamentos = async (usuarioId) => {
    try {
      const response = await api.get(`/agendamentos/usuario/${usuarioId}`);
      const agendamentos = response.data || [];
      
      const agendamentosFormatados = {};
      agendamentos.forEach(agendamento => {
        if (agendamento.data_hora) {
          const dateObj = new Date(agendamento.data_hora);
          const adjustedDate = new Date(dateObj.getTime() + dateObj.getTimezoneOffset() * 60000);
          const data = adjustedDate.toISOString().split('T')[0];
          
          if (data) {
            if (!agendamentosFormatados[data]) {
              agendamentosFormatados[data] = {
                marked: true,
                dots: [{
                  key: 'agendamento',
                  color: '#FF6B6B',
                  selectedDotColor: '#FF6B6B'
                }],
                appointments: []
              };
            }
            
            let time = '';
            if (agendamento.data_hora && agendamento.data_hora.includes('T')) {
              const date = new Date(agendamento.data_hora);
              time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            } else if (agendamento.data_hora && agendamento.data_hora.includes(' ')) {
              time = agendamento.data_hora.split(' ')[1].substring(0, 5);
            }
            
            agendamentosFormatados[data].appointments.push({
              ...agendamento,
              id: agendamento.id ? agendamento.id.toString() : Date.now().toString(),
              date: data,
              time: time,
              completed: agendamento.status === 'concluido'
            });
          }
        }
      });
      
      setAppointments(agendamentosFormatados);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
      Alert.alert('Erro', 'Não foi possível carregar os agendamentos');
    }
  };

  // FUNÇÃO: Navegação para tela de avaliação
  const handleAvaliarAgendamento = (agendamento) => {
    console.log('Navegando para avaliação:', agendamento);
    
    if (!agendamento || !agendamento.id) {
      Alert.alert('Erro', 'Agendamento inválido');
      return;
    }

    // Navega dentro do CalendarioStack
    navigation.navigate('AvaliacaoScreen', {
      agendamento: {
        id: agendamento.id,
        petsitter_id: agendamento.petsitter_id,
        petsitter_nome: agendamento.petsitter_nome,
        titulo: agendamento.titulo,
        data_hora: agendamento.data_hora,
        valor: agendamento.valor
      }
    });
  };

  // FUNÇÃO: Abrir modal para alterar status
  const handleAlterarStatus = (agendamento) => {
    setSelectedAppointment(agendamento);
    setShowStatusModal(true);
  };

  // FUNÇÃO: Atualizar status do agendamento
  const handleAtualizarStatus = async (novoStatus) => {
    if (!selectedAppointment || !selectedAppointment.id) {
      Alert.alert('Erro', 'Agendamento inválido');
      return;
    }

    try {
      // Atualizar no backend
      const response = await api.put(`/agendamentos/${selectedAppointment.id}/status`, {
        status: novoStatus
      });

      if (response.data) {
        Alert.alert('Sucesso', 'Status atualizado com sucesso!');
        setShowStatusModal(false);
        
        // Atualizar localmente
        setAppointments(prev => {
          const updatedAppointments = { ...prev };
          
          Object.keys(updatedAppointments).forEach(date => {
            updatedAppointments[date].appointments = updatedAppointments[date].appointments.map(app => {
              if (app.id === selectedAppointment.id) {
                return { ...app, status: novoStatus };
              }
              return app;
            });
          });
          
          return updatedAppointments;
        });
        
        // Recarregar dados
        if (usuario) {
          await carregarAgendamentos(usuario.id);
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o status');
    }
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    setShowModal(true);
    // Reset com estrutura atualizada
    setNewAppointment({
      tutor_id: '',
      petsitter_id: '',
      titulo: '',
      data_hora: '',
      duracao: 60,
      observacoes: '',
      valor: '',
      time: ''
    });
  };

  const formatarValor = (valor) => {
    let valorFormatado = valor.replace(/[^\d,]/g, '');
    
    const partes = valorFormatado.split(',');
    if (partes.length > 2) {
      valorFormatado = partes[0] + ',' + partes.slice(1).join('');
    }
    
    if (partes.length === 2 && partes[1].length > 2) {
      valorFormatado = partes[0] + ',' + partes[1].substring(0, 2);
    }
    
    return valorFormatado;
  };

  const converterValorParaNumero = (valorString) => {
    if (!valorString) return 0;
    const valorLimpo = valorString.replace(',', '.');
    return parseFloat(valorLimpo) || 0;
  };

  const handleAddAppointment = async () => {
    if (!usuario) {
      Alert.alert('Erro', 'Usuário não identificado');
      return;
    }

    if (usuario.tipo !== 'pessoa_fisica') {
      Alert.alert('Erro', 'Apenas tutores podem criar agendamentos');
      return;
    }

    // Validações
    if (!newAppointment.titulo || !newAppointment.petsitter_id) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios');
      return;
    }

    if (!newAppointment.time) {
      Alert.alert('Atenção', 'Selecione um horário');
      return;
    }

    if (!newAppointment.valor) {
      Alert.alert('Atenção', 'Informe o valor');
      return;
    }

    // Formatar data e hora no formato MySQL (YYYY-MM-DD HH:MM:SS)
    const [horas, minutos] = newAppointment.time.split(':');
    
    // Criar data no formato correto
    const dataHoraMySQL = `${selectedDate} ${horas}:${minutos}:00`;
    
    try {
      // Dados para enviar - usando formato MySQL diretamente
      const dadosParaEnviar = {
        tutor_id: usuario.id,
        petsitter_id: newAppointment.petsitter_id,
        titulo: newAppointment.titulo,
        data_hora: dataHoraMySQL, // Formato MySQL: YYYY-MM-DD HH:MM:SS
        duracao: newAppointment.duracao || 60,
        observacoes: newAppointment.observacoes || '',
        valor: converterValorParaNumero(newAppointment.valor)
      };

      const response = await api.post('/agendamentos', dadosParaEnviar);

      if (response.data) {
        Alert.alert('Sucesso', 'Agendamento criado com sucesso!');
        setShowModal(false);
        // Reset do formulário
        setNewAppointment({
          tutor_id: '',
          petsitter_id: '',
          titulo: '',
          data_hora: '',
          duracao: 60,
          observacoes: '',
          valor: '',
          time: ''
        });
        
        await carregarAgendamentos(usuario.id);
      }
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      Alert.alert(
        'Erro', 
        error.response?.data?.error || error.message || 'Erro ao criar agendamento'
      );
    }
  };

  const handleDeleteAppointment = async (date, appointmentId) => {
    if (!usuario || !appointmentId) {
      Alert.alert('Erro', 'Dados inválidos para exclusão');
      return;
    }

    Alert.alert(
      'Cancelar Agendamento',
      'Tem certeza que deseja cancelar este agendamento?',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/agendamentos/${appointmentId}`, {
                data: { usuario_id: usuario.id }
              });
              
              setAppointments(prev => {
                const updatedDate = {
                  ...prev[date],
                  appointments: prev[date].appointments.filter(apt => apt.id !== appointmentId)
                };

                if (updatedDate.appointments.length === 0) {
                  const { [date]: removed, ...rest } = prev;
                  return rest;
                }

                return { ...prev, [date]: updatedDate };
              });
              
              Alert.alert('Sucesso', 'Agendamento cancelado com sucesso!');
            } catch (error) {
              console.error('Erro ao cancelar agendamento:', error);
              Alert.alert('Erro', 'Não foi possível cancelar o agendamento');
            }
          }
        }
      ]
    );
  };

  const getAppointmentsForSelectedDate = () => {
    return appointments[selectedDate]?.appointments || [];
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const adjustedDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
    
    return adjustedDate.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const markedDates = {
    ...Object.keys(appointments).reduce((acc, date) => {
      if (appointments[date]?.appointments?.length > 0) {
        acc[date] = {
          marked: true,
          dotColor: '#FF6B6B'
        };
      }
      return acc;
    }, {}),
    ...(selectedDate ? {
      [selectedDate]: {
        selected: true,
        selectedColor: '#B5E48C',
        selectedTextColor: '#000000'
      }
    } : {})
  };

  // FUNÇÃO RENDERIZADORA
  const renderAppointmentCard = (appointment) => {
    return (
      <View key={appointment.id} style={styles.appointmentCard}>
        <View style={styles.appointmentHeader}>
          <Text style={styles.appointmentTitle}>{appointment.titulo || 'Sem título'}</Text>
          <View style={styles.appointmentActions}>
            {/* BOTÃO AVALIAR - APENAS PARA AGENDAMENTOS CONCLUÍDOS E TUTORES */}
            {appointment.status === 'concluido' && usuario && usuario.tipo === 'pessoa_fisica' && (
              <TouchableOpacity 
                style={styles.avaliarButton}
                onPress={() => handleAvaliarAgendamento(appointment)}
              >
                <Ionicons name="star" size={20} color="#ffffffff" />
                <Text style={styles.avaliarButtonText}>Avaliar</Text>
              </TouchableOpacity>
            )}
            
            {/* BOTÃO ALTERAR STATUS - PARA TODOS OS USUÁRIOS */}
            <TouchableOpacity 
              style={styles.statusButton}
              onPress={() => handleAlterarStatus(appointment)}
            >
              <Ionicons name="options-outline" size={20} color="#4A90E2" />
              <Text style={styles.statusButtonText}>Status</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => handleDeleteAppointment(selectedDate, appointment.id)}
            >
              <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.appointmentDetails}>
          {appointment.time && (
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{appointment.time}</Text>
            </View>
          )}
          
          {appointment.petsitter_nome && (
            <View style={styles.detailRow}>
              <Ionicons name="person-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{appointment.petsitter_nome}</Text>
            </View>
          )}
          
          {appointment.observacoes && (
            <View style={styles.detailRow}>
              <Ionicons name="chatbubble-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{appointment.observacoes}</Text>
            </View>
          )}
          
          {appointment.valor && (
            <View style={styles.detailRow}>
              <Ionicons name="cash-outline" size={16} color="#666" />
              <Text style={styles.detailText}>R$ {parseFloat(appointment.valor).toFixed(2).replace('.', ',')}</Text>
            </View>
          )}
          
          <View style={styles.detailRow}>
            <Ionicons name="information-circle-outline" size={16} color="#666" />
            <Text style={styles.detailText}>
              Status: <Text style={{ fontWeight: 'bold', color: getStatusColor(appointment.status) }}>
                {getStatusText(appointment.status)}
              </Text>
            </Text>
          </View>
        </View>
        
        {appointment.status && (
          <View style={[
            styles.statusIndicator,
            { backgroundColor: getStatusColor(appointment.status) }
          ]}>
            <Text style={styles.statusText}>
              {getStatusText(appointment.status)}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Calendário</Text>
        <Text style={styles.subtitle}>Gerencie seus agendamentos</Text>
      </View>

      {/* Calendário */}
      <View style={styles.calendarContainer}>
        <Calendar
          current={new Date().toISOString().split('T')[0]}
          minDate={'2024-01-01'}
          maxDate={'2025-12-31'}
          onDayPress={handleDayPress}
          markedDates={markedDates}
          theme={{
            backgroundColor: '#FEFAF6',
            calendarBackground: '#FFF',
            textSectionTitleColor: '#1E1E1E',
            selectedDayBackgroundColor: '#B5E48C',
            selectedDayTextColor: '#1E1E1E',
            todayTextColor: '#FF6B6B',
            dayTextColor: '#1E1E1E',
            textDisabledColor: '#DDD',
            dotColor: '#FF6B6B',
            selectedDotColor: '#FFF',
            arrowColor: '#FF6B6B',
            monthTextColor: '#1E1E1E',
            textDayFontWeight: '400',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '600',
            textDayFontSize: 16,
            textMonthFontSize: 18,
            textDayHeaderFontSize: 14
          }}
          style={styles.calendar}
        />
      </View>

      {/* Agendamentos do Dia */}
      <View style={styles.appointmentsSection}>
        <Text style={styles.sectionTitle}>
          {selectedDate ? `Agendamentos - ${formatDate(selectedDate)}` : 'Selecione uma data'}
        </Text>
        
        <ScrollView style={styles.appointmentsList}>
          {getAppointmentsForSelectedDate().length === 0 ? (
            <View style={styles.noAppointments}>
              <Ionicons name="calendar-outline" size={50} color="#DDD" />
              <Text style={styles.noAppointmentsText}>
                {selectedDate ? 'Nenhum agendamento para esta data' : 'Selecione uma data para ver os agendamentos'}
              </Text>
            </View>
          ) : (
            getAppointmentsForSelectedDate().map((appointment) => renderAppointmentCard(appointment))
          )}
        </ScrollView>
      </View>

      {/* Modal para Novo Agendamento */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Novo Agendamento - {selectedDate && formatDate(selectedDate)}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E1E" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Título do Agendamento *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Passeio com o Thor"
                  value={newAppointment.titulo}
                  onChangeText={(text) => setNewAppointment(prev => ({ ...prev, titulo: text }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Horário *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.timeSlots}>
                    {timeSlots.map((time) => (
                      <TouchableOpacity
                        key={time}
                        style={[
                          styles.timeSlot,
                          newAppointment.time === time && styles.timeSlotSelected
                        ]}
                        onPress={() => setNewAppointment(prev => ({ ...prev, time }))}
                      >
                        <Text style={[
                          styles.timeSlotText,
                          newAppointment.time === time && styles.timeSlotTextSelected
                        ]}>
                          {time}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Seleção de Petsitter */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Petsitter *</Text>
                {petsitters.length === 0 ? (
                  <Text style={styles.noDataText}>Nenhum petsitter disponível</Text>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.petSitterSlots}>
                      {petsitters.map((sitter) => (
                        <TouchableOpacity
                          key={sitter.id}
                          style={[
                            styles.petSitterSlot,
                            newAppointment.petsitter_id === sitter.id && styles.petSitterSlotSelected
                          ]}
                          onPress={() => setNewAppointment(prev => ({ ...prev, petsitter_id: sitter.id }))}
                        >
                          <Ionicons name="person-outline" size={16} color={newAppointment.petsitter_id === sitter.id ? '#333' : '#666'} />
                          <Text style={[
                            styles.petSitterSlotText,
                            newAppointment.petsitter_id === sitter.id && styles.petSitterSlotTextSelected
                          ]}>
                            {sitter.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Observações</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Alguma observação importante..."
                  multiline
                  numberOfLines={3}
                  value={newAppointment.observacoes}
                  onChangeText={(text) => setNewAppointment(prev => ({ ...prev, observacoes: text }))}
                />
              </View>

              {/* Campo de valor com vírgula */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Valor (R$) *</Text>
                <View style={styles.valorContainer}>
                  <Text style={styles.currencySymbol}>R$</Text>
                  <TextInput
                    style={[styles.input, styles.valorInput]}
                    placeholder="50,00"
                    keyboardType="numeric"
                    value={newAppointment.valor}
                    onChangeText={(text) => {
                      const valorFormatado = formatarValor(text);
                      setNewAppointment(prev => ({ ...prev, valor: valorFormatado }));
                    }}
                  />
                </View>
                <Text style={styles.valorHelper}>Use vírgula para centavos (ex: 50,00)</Text>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.confirmButton, 
                  (!newAppointment.titulo || !newAppointment.petsitter_id || !newAppointment.time || !newAppointment.valor) && 
                  styles.confirmButtonDisabled]}
                onPress={handleAddAppointment}
                disabled={!newAppointment.titulo || !newAppointment.petsitter_id || !newAppointment.time || !newAppointment.valor}
              >
                <Text style={styles.confirmButtonText}>Agendar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL: Alterar Status */}
      <Modal
        visible={showStatusModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Alterar Status
              </Text>
              <TouchableOpacity onPress={() => setShowStatusModal(false)}>
                <Ionicons name="close" size={24} color="#1E1E1E" />
              </TouchableOpacity>
            </View>

            <View style={styles.statusModalBody}>
              {selectedAppointment && (
                <>
                  <Text style={styles.statusAppointmentTitle}>
                    {selectedAppointment.titulo}
                  </Text>
                  <Text style={styles.statusCurrent}>
                    Status atual: <Text style={{ color: getStatusColor(selectedAppointment.status) }}>
                      {getStatusText(selectedAppointment.status)}
                    </Text>
                  </Text>
                  
                  <Text style={styles.statusLabel}>Selecione o novo status:</Text>
                  
                  <ScrollView style={styles.statusOptionsContainer}>
                    {statusOptions.map((status) => (
                      <TouchableOpacity
                        key={status.value}
                        style={[
                          styles.statusOption,
                          { backgroundColor: status.color + '40' } // 40 = 25% de opacidade
                        ]}
                        onPress={() => handleAtualizarStatus(status.value)}
                      >
                        <View style={[styles.statusColorDot, { backgroundColor: status.color }]} />
                        <Text style={styles.statusOptionText}>{status.label}</Text>
                        {selectedAppointment.status === status.value && (
                          <Ionicons name="checkmark-circle" size={20} color={status.color} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowStatusModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Funções auxiliares para status
const getStatusColor = (status) => {
  switch (status) {
    case 'concluido': return '#B5E48C';
    case 'cancelado': return '#FF6B6B';
    case 'em_andamento': return '#4A90E2';
    case 'confirmado': return '#FFC9A9';
    case 'aguardando_exclusao': return '#FFA500';
    default: return '#FFC9A9'; // agendado
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'agendado': return 'Agendado';
    case 'confirmado': return 'Confirmado';
    case 'em_andamento': return 'Em Andamento';
    case 'concluido': return 'Concluído';
    case 'cancelado': return 'Cancelado';
    case 'aguardando_exclusao': return 'Aguardando Exclusão';
    default: return status || 'Agendado';
  }
};

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FEFAF6',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  calendarContainer: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  calendar: {
    borderRadius: 12,
  },
  appointmentsSection: {
    flex: 1,
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 16,
  },
  appointmentsList: {
    flex: 1,
  },
  noAppointments: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  noAppointmentsText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
  },
  appointmentCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  appointmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    flex: 1,
  },
  appointmentActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avaliarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  avaliarButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E1E1E',
    marginLeft: 4,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  statusButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4A90E2',
    marginLeft: 4,
  },
  deleteButton: {
    padding: 4,
  },
  appointmentDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  statusIndicator: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E1E1E',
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
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1E1E',
    flex: 1,
  },
  modalForm: {
    maxHeight: 400,
  },
  statusModalBody: {
    maxHeight: 400,
  },
  statusAppointmentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 10,
  },
  statusCurrent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
    marginBottom: 12,
  },
  statusOptionsContainer: {
    maxHeight: 300,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  statusColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusOptionText: {
    fontSize: 16,
    color: '#1E1E1E',
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 10,
  },
  timeSlots: {
    flexDirection: 'row',
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
    minWidth: 70,
    alignItems: 'center',
  },
  timeSlotSelected: {
    backgroundColor: '#FF6B6B',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#666',
  },
  timeSlotTextSelected: {
    color: '#FFF',
    fontWeight: '600',
  },
  petSitterSlots: {
    flexDirection: 'row',
  },
  petSitterSlot: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
    alignItems: 'center',
    flexDirection: 'row',
    minWidth: 100,
    justifyContent: 'center',
  },
  petSitterSlotSelected: {
    backgroundColor: '#B5E48C',
  },
  petSitterSlotText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  petSitterSlotTextSelected: {
    color: '#1E1E1E',
    fontWeight: '600',
  },
  valorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginRight: 8,
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  valorInput: {
    paddingLeft: 40,
  },
  valorHelper: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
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
  confirmButtonDisabled: {
    backgroundColor: '#FFB5B5',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  }
});