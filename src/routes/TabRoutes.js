import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from '@expo/vector-icons';

import MenuStack from './MenuStack'; 
import Favoritos from '../pages/homeScreen/fav';
import Principal from "../pages/homeScreen/telaPrincipal";
import Calendario from '../pages/homeScreen/calendario';
import Chat from '../pages/homeScreen/chat';

const Tab = createBottomTabNavigator();

export default function TabRoutes() {
  return (
    <Tab.Navigator
      initialRouteName="Home" // 
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FF6B6B',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#ddd',
          height: 70,
          paddingBottom: 6,
          paddingTop: 8,
        },
        tabBarLabelStyle: { 
          fontSize: 15, 
          fontWeight: '500' 
        },
      }}
    >
      <Tab.Screen 
        name="Menu" 
        component={MenuStack} 
        options={{
          tabBarLabel: 'Menu',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "menu" : "menu-outline"} 
              size={28}
              color={color} 
            />
          ),
        }}
      />

      <Tab.Screen 
        name="Favoritos" 
        component={Favoritos}
        options={{
          tabBarLabel: 'Favoritos',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "heart" : "heart-outline"} 
              size={28}
              color={color} 
            />
          ),
        }}
      />

      <Tab.Screen 
        name="Home" 
        component={Principal}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "home" : "home-outline"} 
              size={28} 
              color={color} 
            />
          ),
        }}
      />

      <Tab.Screen 
        name="Calendário" 
        component={Calendario}
        options={{
          tabBarLabel: 'Calendário',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "calendar" : "calendar-outline"} 
              size={28} 
              color={color} 
            />
          ),
        }}
      />

    <Tab.Screen 
        name="Chat" 
        component={Chat}
        options={{
          tabBarLabel: 'Chat',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "chatbubble" : "chatbubble-outline"} 
              size={28} 
              color={color} 
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}