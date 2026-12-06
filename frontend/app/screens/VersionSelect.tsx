import { Colors } from '@/constants/theme';
// app/screens/VersionSelect.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function VersionSelectScreen() {
  const router = useRouter();

  const versions = [
    { id: '1', name: 'Louis Segond', fullname: 'Louis Segond 1910', accent: Colors.light.background },
    { id: '2', name: 'La Bible Semeur', fullname: 'Bible Semeur', accent: Colors.light.surface },
  ];

  const handleSelect = (versionName: string) => {
    router.replace({
      pathname: '/screens/(tabs)/bible',
      params: { selectedVersion: versionName }
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.appHeader}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/screens/(tabs)/Home')}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.secondary} />
        </TouchableOpacity>

        <Text style={styles.appTitle}>Croire & Obéir</Text>

        <TouchableOpacity onPress={() => router.push('/screens/SearchByTopic')}>
          <Ionicons name="search" size={22} color={Colors.light.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.heroContent}>
          <Text style={styles.pageTitle}>Versions</Text>
          <Text style={styles.intro}>Choisissez la version biblique que vous souhaitez lire.</Text>
        </View>

        <FlatList
          data={versions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.versionCard, { backgroundColor: item.accent }]}
              onPress={() => handleSelect(item.name)}
              activeOpacity={0.9}
            >
              <View style={styles.cardTextWrap}>
                <Text style={styles.versionName}>{item.name}</Text>
                <Text style={styles.versionFull}>{item.fullname}</Text>
              </View>

              <View style={styles.iconWrap}>
                <Ionicons name="chevron-forward" size={18} color={Colors.light.primary} />
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  appHeader: {
    height: 130,
    backgroundColor: Colors.light.background,
    paddingHorizontal: 20,
    paddingTop: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appTitle: {
    fontFamily: 'Newsreader',
    fontStyle: 'normal',
    fontSize: 22,
    fontWeight: '700',
    color: Colors.light.secondary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  heroContent: {
    marginBottom: 20,
  },
  pageTitle: {
    fontFamily: 'Newsreader',
    color: Colors.light.secondary,
    fontWeight: '700',
    fontSize: 38,
    marginBottom: 10,
  },
  intro: {
    color: Colors.light.textSecondary,
    fontSize: 16,
    lineHeight: 22,
  },
  listContainer: {
    paddingBottom: 30,
  },
  versionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 18,
    marginBottom: 14,
    borderRadius: 18,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTextWrap: {
    flex: 1,
  },
  versionName: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: Colors.light.secondary,
    marginBottom: 4,
  },
  versionFull: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.light.overlayLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
