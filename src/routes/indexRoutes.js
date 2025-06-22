import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import IndexLogin from '../pages/login/indexLogin';
import Login from '../pages/login/login';
import Cadastro from '../pages/login/cadastro';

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
    </Stack.Navigator>
  );
}
