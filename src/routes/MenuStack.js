// routes/MenuStack.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Importações das telas do menu
import Menu from '../pages/homeScreen/menu';
import Configuracoes from '../pages/homeScreen/Configuracoes';
import FaleConosco from '../pages/homeScreen/FaleConosco';
import SobreNos from '../pages/homeScreen/SobreNos';
import TermosUso from '../pages/homeScreen/TermosUso';
import Busca from '../pages/homeScreen/Busca';

const Stack = createNativeStackNavigator();

export default function MenuStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Menu" component={Menu} />
      <Stack.Screen name="Configuracoes" component={Configuracoes} />
      <Stack.Screen name="FaleConosco" component={FaleConosco} />
      <Stack.Screen name="SobreNos" component={SobreNos} />
      <Stack.Screen name="TermosUso" component={TermosUso} />
      <Stack.Screen name="Busca" component={Busca} />
    </Stack.Navigator>
  );
}