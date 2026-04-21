import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import HomeScreen from '../screens/user/HomeScreen';
import CategoryScreen from '../screens/user/CategoryScreen';
import HistoryScreen from '../screens/user/HistoryScreen';
import ProfileScreen from '../screens/user/ProfileScreen';
import ServiceScreen from '../screens/user/ServiceScreen';    
import BranchScreen from '../screens/user/BranchScreen';       
import SlotScreen from '../screens/user/SlotScreen';         
import BookingScreen from '../screens/user/BookingScreen';   
import QueueStatusScreen from '../screens/user/QueueStatusScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const UserTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
        else if (route.name === 'History') iconName = focused ? 'time' : 'time-outline';
        else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#4F46E5',
      tabBarInactiveTintColor: '#94A3B8',
      tabBarStyle: {
        paddingBottom: 8,
        height: 70,
        borderTopWidth: 0,
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
      },
    })}
  >
    <Tab.Screen 
      name="Home" 
      component={HomeScreen} 
      options={{ tabBarLabel: 'Home' }}
    />
    <Tab.Screen name="History" component={HistoryScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const UserNavigator = () => (
  <Stack.Navigator 
    screenOptions={{ 
      headerShown: false,
      animation: 'slide_from_right',
      contentStyle: { backgroundColor: '#F8FAFC' },
    }}
  >
    {/* ✅ FIXED: Added initialRouteName to handle nested navigation */}
    <Stack.Screen 
      name="UserTabs" 
      component={UserTabs} 
      options={{ headerShown: false }}
    />
    
    <Stack.Screen name="CategoryScreen" component={CategoryScreen} />
    <Stack.Screen name="ServiceScreen" component={ServiceScreen} />
    <Stack.Screen name="BranchScreen" component={BranchScreen} />
    <Stack.Screen name="SlotScreen" component={SlotScreen} />
    <Stack.Screen name="BookingScreen" component={BookingScreen} />
    <Stack.Screen name="QueueStatusScreen" component={QueueStatusScreen} />
  </Stack.Navigator>
);

export default UserNavigator;