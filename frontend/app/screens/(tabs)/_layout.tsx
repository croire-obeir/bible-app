import React from 'react';
import { Tabs, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { BottomTabBar, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { TouchableOpacityProps } from 'react-native';
import type { ComponentProps } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TabBarVisibilityProvider, useTabBarVisibilityContext } from '../../../components/tab-bar-visibility';
import { colors } from '@/theme';

export default function TabsLayout() {
  return (
    <TabBarVisibilityProvider>
      <Tabs
        tabBar={(props) => <AnimatedTabBar {...props} />}
        screenOptions={{
          headerShown: false,

          tabBarActiveTintColor: colors.marone,
          tabBarInactiveTintColor: colors.marone,

          tabBarBackground: () => <GlassBackground />,

          tabBarStyle: {
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            height: 58,
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: 70,
            borderRadius: 30,
            paddingBottom: 8,
            paddingTop: 5,
            // Android draws ugly shadows behind transparent views
            elevation: 0,
            shadowColor: '#a0a0a0',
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
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="home" color={color} size={size} focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="bible" // Points to app/screens/(tabs)/bible.tsx
          options={{
            title: 'BIBLE',
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="book" color={color} size={size} focused={focused} />,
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
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="library" color={color} size={size} focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="Contact"
          options={{
            title: 'CONTACT',
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="chatbubble-ellipses" color={color} size={size} focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="Profile"
          options={{
            title: 'PROFILE',
            tabBarIcon: ({ color, size, focused }) => <TabIcon name="person" color={color} size={size} focused={focused} />,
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

function GlassBackground() {
  return (
    <View style={styles.glass}>
      <BlurView
        experimentalBlurMethod="dimezisBlurView" // real blur on Android
        intensity={40} // higher = frostier
        tint="light"
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glassSheen} />
    </View>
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
    // box-none: touches outside the bar reach the content underneath
    <Animated.View pointerEvents={hidden ? 'none' : 'box-none'} style={[styles.animatedTabBar, { transform: [{ translateY }] }]}>
      <BottomTabBar {...props} />
    </Animated.View>
  );
}

type IconName = ComponentProps<typeof Ionicons>['name'];

function TabIcon({
  name,
  color,
  size,
  focused,
}: {
  name: 'home' | 'book' | 'library' | 'chatbubble-ellipses' | 'person';
  color: string;
  size: number;
  focused: boolean;
}) {
  const iconName = (focused ? name : `${name}-outline`) as IconName;

  return (
    <View style={styles.icon}>
      <Ionicons name={iconName} size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  animatedTabBar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 128 },
  glass: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 30,
    overflow: 'hidden', // clips the blur to the rounded shape
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  glassSheen: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  icon: { alignItems: 'center', minHeight: 24 },
});