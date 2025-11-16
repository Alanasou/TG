import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';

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
  const [appointments, setAppointments] = useState({});
  const [newAppointment, setNewAppointment] = useState({
    title: '',
    time: '',
    petSitter: '',
    service: '',
    notes: ''
  });

  // Serviços disponíveis
  const services = [
    'Passeio',
    'Hospedagem',
    'Creche',
    'Banho & Tosa',
    'Veterinário',
    'Medicação'
  ];

  // Petsitters disponíveis
  const petSitters = [
    'Ana PetLover',
    'Lucas CuidaBem',
    'Clara Amiga dos Pets',
    'Dr. Pedro Vet',
    'Mariana Banho&Tosa'
  ];

  // Horários disponíveis
  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '14:00', 
    '15:00', '16:00', '17:00', '18:00'
  ];

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    setShowModal(true);
    setNewAppointment({
      title: '',
      time: '',
      petSitter: '',
      service: '',
      notes: ''
    });
  };

  const handleAddAppointment = () => {
    if (!newAppointment.title || !newAppointment.time || !newAppointment.petSitter || !newAppointment.service) {
      Alert.alert('Atenção', 'Preencha todos os campos obrigatórios');
      return;
    }

    const appointmentKey = `${selectedDate}-${newAppointment.time}`;
    const appointmentData = {
      ...newAppointment,
      id: appointmentKey,
      date: selectedDate,
      completed: false
    };

    setAppointments(prev => ({
      ...prev,
      [selectedDate]: {
        ...prev[selectedDate],
        marked: true,
        dots: [{
          key: appointmentKey,
          color: '#FF6B6B',
          selectedDotColor: '#FF6B6B'
        }],
        appointments: [...(prev[selectedDate]?.appointments || []), appointmentData]
      }
    }));

    Alert.alert('Sucesso', 'Agendamento adicionado com sucesso!');
    setShowModal(false);
  };

  const handleDeleteAppointment = (date, appointmentId) => {
    Alert.alert(
      'Cancelar Agendamento',
      'Tem certeza que deseja cancelar este agendamento?',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim',
          style: 'destructive',
          onPress: () => {
            setAppointments(prev => {
              const updatedDate = {
                ...prev[date],
                appointments: prev[date].appointments.filter(apt => apt.id !== appointmentId)
              };

              // Remove a data se não houver mais agendamentos
              if (updatedDate.appointments.length === 0) {
                const { [date]: removed, ...rest } = prev;
                return rest;
              }

              return { ...prev, [date]: updatedDate };
            });
          }
        }
      ]
    );
  };

  const getAppointmentsForSelectedDate = () => {
    return appointments[selectedDate]?.appointments || [];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const markedDates = {
    ...Object.keys(appointments).reduce((acc, date) => {
      acc[date] = appointments[date];
      return acc;
    }, {}),
    [selectedDate]: {
      ...appointments[selectedDate],
      selected: true,
      selectedColor: '#B5E48C'
    }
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
          markingType={'multi-dot'}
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
            getAppointmentsForSelectedDate().map((appointment, index) => (
              <View key={appointment.id} style={styles.appointmentCard}>
                <View style={styles.appointmentHeader}>
                  <Text style={styles.appointmentTitle}>{appointment.title}</Text>
                  <TouchableOpacity 
                    onPress={() => handleDeleteAppointment(selectedDate, appointment.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.appointmentDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="time-outline" size={16} color="#666" />
                    <Text style={styles.detailText}>{appointment.time}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={16} color="#666" />
                    <Text style={styles.detailText}>{appointment.petSitter}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Ionicons name="paw-outline" size={16} color="#666" />
                    <Text style={styles.detailText}>{appointment.service}</Text>
                  </View>
                  
                  {appointment.notes && (
                    <View style={styles.detailRow}>
                      <Ionicons name="document-text-outline" size={16} color="#666" />
                      <Text style={styles.detailText}>{appointment.notes}</Text>
                    </View>
                  )}
                </View>
                
                <View style={[
                  styles.statusIndicator,
                  { backgroundColor: appointment.completed ? '#B5E48C' : '#FFC9A9' }
                ]}>
                  <Text style={styles.statusText}>
                    {appointment.completed ? 'Concluído' : 'Agendado'}
                  </Text>
                </View>
              </View>
            ))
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
                  value={newAppointment.title}
                  onChangeText={(text) => setNewAppointment(prev => ({ ...prev, title: text }))}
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

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Petsitter *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.petSitterSlots}>
                    {petSitters.map((sitter) => (
                      <TouchableOpacity
                        key={sitter}
                        style={[
                          styles.petSitterSlot,
                          newAppointment.petSitter === sitter && styles.petSitterSlotSelected
                        ]}
                        onPress={() => setNewAppointment(prev => ({ ...prev, petSitter: sitter }))}
                      >
                        <Text style={[
                          styles.petSitterSlotText,
                          newAppointment.petSitter === sitter && styles.petSitterSlotTextSelected
                        ]}>
                          {sitter}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Serviço *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.serviceSlots}>
                    {services.map((service) => (
                      <TouchableOpacity
                        key={service}
                        style={[
                          styles.serviceSlot,
                          newAppointment.service === service && styles.serviceSlotSelected
                        ]}
                        onPress={() => setNewAppointment(prev => ({ ...prev, service }))}
                      >
                        <Text style={[
                          styles.serviceSlotText,
                          newAppointment.service === service && styles.serviceSlotTextSelected
                        ]}>
                          {service}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Observações</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Alguma observação importante..."
                  multiline
                  numberOfLines={3}
                  value={newAppointment.notes}
                  onChangeText={(text) => setNewAppointment(prev => ({ ...prev, notes: text }))}
                />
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
                style={styles.confirmButton}
                onPress={handleAddAppointment}
              >
                <Text style={styles.confirmButtonText}>Agendar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Adicione o TextInput no import
import { TextInput } from 'react-native';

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
  },
  statusIndicator: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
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
  timeSlots: {
    flexDirection: 'row',
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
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
  },
  petSitterSlotSelected: {
    backgroundColor: '#B5E48C',
  },
  petSitterSlotText: {
    fontSize: 12,
    color: '#666',
  },
  petSitterSlotTextSelected: {
    color: '#1E1E1E',
    fontWeight: '600',
  },
  serviceSlots: {
    flexDirection: 'row',
  },
  serviceSlot: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
  },
  serviceSlotSelected: {
    backgroundColor: '#FFC9A9',
  },
  serviceSlotText: {
    fontSize: 12,
    color: '#666',
  },
  serviceSlotTextSelected: {
    color: '#1E1E1E',
    fontWeight: '600',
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
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});