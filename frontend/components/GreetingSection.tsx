// components/GreetingSection.tsx
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { common, typography } from '@/theme';

const GreetingSection = () => {
  const [username, setUsername] = useState('');
  const [greeting, setGreeting] = useState('Bonjour');

  useEffect(() => {
    const loadGreeting = async () => {
      try {
        const storedProfile = await AsyncStorage.getItem('userprofile');

        if (storedProfile) {
          const profile = JSON.parse(storedProfile);
          setUsername(profile.username?.trim() || '');
        }

        const hour = new Date().getHours();
        setGreeting(hour >= 18 || hour < 5 ? 'Bonsoir' : 'Bonjour');
      } catch (error) {
        console.error('Error loading greeting:', error);
      }
    };

    loadGreeting();
  }, []);

  return (
    <View style={common.pageHeader}>
      <Text style={typography.heading}>
        {username ? `${greeting} ${username}` : `${greeting} 👋`}
      </Text>

      <Text style={typography.textMedium}>Heureux de vous retrouver</Text>
    </View>
  );
};

export default GreetingSection;
