// Crie um novo arquivo: CalendarioStack.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Calendario from '../pages/homeScreen/calendario';
import AvaliacaoScreen from '../pages/homeScreen/AvaliacaoScreen';

const Stack = createNativeStackNavigator();

export default function CalendarioStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="CalendarioMain" 
        component={Calendario} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="AvaliacaoScreen" 
        component={AvaliacaoScreen}
        options={{ 
          headerShown: true,
          title: 'Avaliar Serviço',
          headerStyle: {
            backgroundColor: '#FEFAF6',
          },
          headerTintColor: '#1E1E1E',
        }}
      />
    </Stack.Navigator>
  );
}