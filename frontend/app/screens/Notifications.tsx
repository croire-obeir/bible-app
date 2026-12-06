import { Colors } from '@/constants/theme';
import React from 'react';
import { useNotifications } from '../../components/notification-context';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function NotificationsScreen() {
  const router = useRouter();
  const { hasNewVideos, hasNewAudios } = useNotifications();

  const notifications = [
  ...(hasNewVideos
    ? [{
        id: 'videos',
        title: 'Nouvelles vidéos',
        description: 'De nouvelles vidéos sont disponibles.',
        icon: 'videocam-outline' as const,
        route: '/screens/(tabs)/Videos' as const,
      }]
    : []),

  ...(hasNewAudios
    ? [{
        id: 'audios',
        title: 'Nouveaux audios',
        description: 'De nouveaux enseignements audio sont disponibles.',
        icon: 'headset-outline' as const,
        route: '/screens/(tabs)/Audios' as const,
      }]
    : []),
];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.light.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/screens/(tabs)/Home')}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.light.secondary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>

        <View style={styles.backButton} />
      </View>

      {/* CONTENT */}
      <View style={styles.content}>
        {notifications.length > 0 ? (
          notifications.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.notificationCard}
              activeOpacity={0.8}
              onPress={() => router.push(item.route)}
            >
              <View style={styles.iconContainer}>
                <Ionicons
                  name={item.icon}
                  size={24}
                  color={Colors.light.primary}
                />
              </View>

              <View style={styles.notificationText}>
                <Text style={styles.notificationTitle}>
                  {item.title}
                </Text>

                <Text style={styles.notificationDescription}>
                  {item.description}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.light.disabledText}
              />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={48}
                color={Colors.light.textSecondary}
            />

            <Text style={styles.emptyTitle}>
              Aucune notification
            </Text>

            <Text style={styles.emptyDescription}>
              Aucune nouvelle notification pour le moment.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  header: {
    height: 100,
    backgroundColor: Colors.light.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 20,
  },

  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    fontFamily: 'Newsreader',
    fontSize: 23,
    fontWeight: '700',
    color: Colors.light.secondary,
  },

  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  notificationText: {
    flex: 1,
  },

  notificationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.light.secondary,
    marginBottom: 5,
  },

  notificationDescription: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    lineHeight: 17,
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.light.secondary,
    marginTop: 15,
    marginBottom: 7,
  },

  emptyDescription: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});