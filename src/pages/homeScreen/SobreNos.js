import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SobreNos() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sobre Nós</Text>
        <Text style={styles.subtitle}>Conheça o Rolê de Pet</Text>
      </View>

      <View style={styles.content}>
        {/* Missão */}
        <View style={styles.card}>
          <Ionicons name="rocket" size={32} color="#FF6B6B" />
          <Text style={styles.cardTitle}>Missão</Text>
          <Text style={styles.cardText}>
            Conectar petsitters de confiança com tutores que valorizam cuidado e bem-estar.
          </Text>
        </View>

        {/* Visão */}
        <View style={styles.card}>
          <Ionicons name="eye" size={32} color="#B5E48C" />
          <Text style={styles.cardTitle}>Visão</Text>
          <Text style={styles.cardText}>
            Ser o app número 1 em serviços para pets no Brasil.
          </Text>
        </View>

        {/* Valores */}
        <View style={styles.card}>
          <Ionicons name="heart" size={32} color="#FFC9A9" />
          <Text style={styles.cardTitle}>Valores</Text>
          <View style={styles.valuesList}>
            <Text style={styles.valueItem}>🤝 Confiança</Text>
            <Text style={styles.valueItem}>❤️ Carinho</Text>
            <Text style={styles.valueItem}>🔒 Segurança</Text>
            <Text style={styles.valueItem}>💰 Acessibilidade</Text>
          </View>
        </View>

        {/* Nossa Equipe */}
        <View style={styles.teamSection}>
          <Text style={styles.teamTitle}>Nossa Equipe</Text>
          
          <View style={styles.teamMember}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>A</Text>
            </View>
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>Alana Souza Ferreira da Cruz</Text>
              <Text style={styles.memberRole}>Desenvolvedora & Fundadora</Text>
            </View>
          </View>

          <View style={styles.teamMember}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>A</Text>
            </View>
            <View style={styles.memberInfo}>
              <Text style={styles.memberName}>Anna Júlia Braga de Oliveira</Text>
              <Text style={styles.memberRole}>Desenvolvedora & Fundadora</Text>
            </View>
          </View>
        </View>

        {/* Versão do App */}
        <View style={styles.version}>
          <Text style={styles.versionText}>Rolê de Pet v1.0.0</Text>
        </View>
      </View>
    </ScrollView>
  );
}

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
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginTop: 12,
    marginBottom: 8,
  },
  cardText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  valuesList: {
    width: '100%',
  },
  valueItem: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  teamSection: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  teamTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
    marginBottom: 16,
    textAlign: 'center',
  },
  teamMember: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFC9A9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1E1E',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E1E1E',
    marginBottom: 4,
  },
  memberRole: {
    fontSize: 14,
    color: '#666',
  },
  version: {
    alignItems: 'center',
    padding: 20,
  },
  versionText: {
    fontSize: 14,
    color: '#999',
  },
});