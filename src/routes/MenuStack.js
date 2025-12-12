import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Menu from '../pages/homeScreen/menu';
import Configuracoes from '../pages/homeScreen/Configuracoes';
import FaleConosco from '../pages/homeScreen/FaleConosco';
import SobreNos from '../pages/homeScreen/SobreNos';
import TermosUso from '../pages/homeScreen/TermosUso';

const Stack = createNativeStackNavigator();

export default function MenuStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Menu" component={Menu} />
      <Stack.Screen name="Configuracoes" component={Configuracoes} />
      <Stack.Screen name="FaleConosco" component={FaleConosco} />
      <Stack.Screen name="SobreNos" component={SobreNos} />
      <Stack.Screen name="TermosUso" component={TermosUso} />
    </Stack.Navigator>
  );
}