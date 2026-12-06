import { Colors } from '@/constants/theme';
import React from 'react';
import { Tabs, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native';
import { BottomTabBar, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { TouchableOpacityProps } from 'react-native';
import type { ComponentProps } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TabBarVisibilityProvider, useTabBarVisibilityContext } from '../../../components/tab-bar-visibility';

export default function TabsLayout() {
  return (
    <TabBarVisibilityProvider>
      <Tabs
        tabBar={(props) => <AnimatedTabBar {...props} />}
        screenOptions={{
    headerShown: false,

    tabBarActiveTintColor: Colors.light.primary,
    tabBarInactiveTintColor: Colors.light.textSecondary,

    tabBarStyle: {
      backgroundColor: Colors.light.background,
      borderTopWidth: 0,
      height: 58,
      position: 'absolute',
      left: 20,
      right: 20,
      bottom: 70,
      borderRadius: 30,
      paddingBottom: 8,
      paddingTop: 5,
      elevation: 4,
      shadowColor: Colors.light.secondary,
      shadowOpacity: 0.15,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowRadius: 12,
    },

    tabBarLabelStyle: {
      fontSize: 9,
      fontWeight: '600',
      marginTop: 2,
    },
  }}
      >
      <Tabs.Screen
        name="Home"
        options={{
          title: 'HOME',
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="book-outline" color={color} size={size} focused={focused} />,
        }}
      />
       <Tabs.Screen
        name="bible" // Points to app/screens/(tabs)/bible.tsx
        options={{
          title: 'BIBLE',
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="book-outline" color={color} size={size} focused={focused} />,
        }}
        />
     <Tabs.Screen
        name="Videos" // Points to app/screens/(tabs)/videos.tsx
        options={{
          href: null,
          tabBarIcon: ({ color, size }) => <Ionicons name="play-circle" size={size} color={color} />,
        }}
        />

      <Tabs.Screen
        name="Audios" // Points to app/screens/(tabs)/audios.tsx
        options={{
          href: null,
          tabBarIcon: ({ color, size }) => <Ionicons name="musical-notes" size={size} color={color} />,
        }}
        />

      <Tabs.Screen
        name="Documents" // Points to app/screens/(tabs)/documents.tsx
        options={{
          href: null,
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="library-outline" color={color} size={size} focused={focused} />,
        }}
        />
      <Tabs.Screen
        name="Contact"
        options={{
          title: 'CONTACT',
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="chatbubble-ellipses-outline" color={color} size={size} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="Profile"
        options={{
          title: 'PROFILE',
          tabBarIcon: ({ color, size, focused }) => <TabIcon name="person-outline" color={color} size={size} focused={focused} />,
          tabBarButton: (props) => {
            const { onPress, delayLongPress: _delayLongPress, disabled, ...rest } = props;
            return (
              <TouchableOpacity
                {...(rest as TouchableOpacityProps)}
                disabled={disabled ?? undefined}
                onPress={async (event) => {
                  const storedData = await AsyncStorage.getItem('userprofile');
                  if (!storedData) {
                    router.push('/screens/Login?returnTo=/screens/Home');
                    return;
                  }
                  onPress?.(event as never);
                }}
              />
            );
          },
        }}
      />
      </Tabs>
    </TabBarVisibilityProvider>
  );
}

function AnimatedTabBar(props: BottomTabBarProps) {
  const { hidden, setTabBarHidden } = useTabBarVisibilityContext();
  const translateY = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    setTabBarHidden(false);
  }, [props.state.index, setTabBarHidden]);

  React.useEffect(() => {
    Animated.timing(translateY, {
      toValue: hidden ? 140 : 0,
      duration: 240,
      useNativeDriver: true,
    }).start();
  }, [hidden, translateY]);

  return (
    <Animated.View pointerEvents={hidden ? 'none' : 'auto'} style={[styles.animatedTabBar, { transform: [{ translateY }] }]}> 
      <BottomTabBar {...props} />
    </Animated.View>
  );
}

function TabIcon({ name, color, size, focused }: { name: ComponentProps<typeof Ionicons>['name']; color: string; size: number; focused: boolean }) {
  return <View style={styles.icon}><Ionicons name={name} size={size} color={color} />{focused && <View style={styles.dot} />}</View>;
}

const styles = StyleSheet.create({
  animatedTabBar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 128 },
  icon: { alignItems: 'center', minHeight: 24 },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: Colors.light.primary, marginTop: 2 },
});
