import React from 'react';
import { useNotifications } from '@/context/NotificationContext';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, common, fonts, typography } from '@/theme';
import CustomHeader from '@/components/CustomHeader';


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
    <View style={common.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F3E7" />

       <CustomHeader
        left={{ icon: 'arrow-back', onPress: () => router.back() }} 
        actions={[
          { icon: 'notifications', label: 'Notifications', },
        ]}
        />
      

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
                  color={colors.marone}
                />
              </View>

              <View style={styles.notificationText}>
                <Text style={typography.subheading}>
                  {item.title}
                </Text>

                <Text style={[typography.textSmall, { marginTop: 5 }]}>
                  {item.description}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={20}
                color="#999999"
              />
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={48}
              color="#B7B190"
            />

            <Text style={styles.emptyTitle}>
              Aucune notificationn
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

  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
  },

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.maroneTint2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
    borderColor: colors.maroneBorder2,
    borderWidth: 1,
  },

  notificationText: {
    flex: 1,
  },

  notificationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A2D55',
    marginBottom: 5,
  },

  notificationDescription: {
    fontSize: 12,
    color: '#777777',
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
    color: '#0A2D55',
    marginTop: 15,
    marginBottom: 7,
  },

  emptyDescription: {
    fontSize: 13,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 20,
  },
});