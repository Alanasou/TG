// indexRoutes.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import IndexLogin from '../pages/login/indexLogin';
import Login from '../pages/login/login';
import Cadastro from '../pages/login/cadastro';
import Alterar from '../pages/login/Alterar';
import Esqueceu from '../pages/login/Esqueceu';
import Verificacao from '../pages/login/Verificacao';
import TabRoutes from './TabRoutes';
import Busca from '../pages/homeScreen/Busca';
import UserProfile from '../pages/perfis/UserProfile';
import PetsitterProfile from '../pages/perfis/PetsitterProfile'; 
import PerfilPetsitter from '../pages/perfis/PerfilPetsitter';
import AvaliacaoScreen from '../pages/homeScreen/AvaliacaoScreen';

const Stack = createNativeStackNavigator();

export default function Routes() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="IndexLogin" component={IndexLogin} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Cadastro" component={Cadastro} />
      <Stack.Screen name="Alterar" component={Alterar} />
      <Stack.Screen name="Esqueceu" component={Esqueceu} />
      <Stack.Screen name="Verificacao" component={Verificacao} />
      <Stack.Screen name="TabRoutes" component={TabRoutes} />
      <Stack.Screen name="Busca" component={Busca} />
      <Stack.Screen name="UserProfile" component={UserProfile} />
      <Stack.Screen name="PetsitterProfile" component={PetsitterProfile} />
      <Stack.Screen name="PerfilPetsitter" component={PerfilPetsitter} />
      
      {/* ADICIONE ESTA TELA: */}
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
          headerBackTitle: 'Voltar',
        }}
      />
    </Stack.Navigator>
  );
}