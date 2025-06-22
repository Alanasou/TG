import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import IndexLogin from '../pages/login/indexLogin';
import Login from '../pages/login/login';
import Cadastro from '../pages/login/cadastro';
import Alterar from '../pages/login/Alterar';
import Esqueceu from '../pages/login/Esqueceu';
import Verificacao from '../pages/login/Verificacao';

const Stack = createNativeStackNavigator();

export default function Routes() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="IndexLogin"
        component={IndexLogin}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Login"
        component={Login}
        options={{ headerShown: false}}
      />
      <Stack.Screen
        name="Cadastro"
        component={Cadastro}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Alterar"
        component={Alterar}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Esqueceu"
        component={Esqueceu}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Verificacao"
        component={Verificacao}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
