import React, { useEffect, useState } from 'react';
import {
  AppState,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ImageBackground,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import VersionDropdownMenu from '../../../components/VersionDropdownMenu';
import { useSQLiteContext } from 'expo-sqlite';
import { useTabBarScroll } from '../../../components/tab-bar-visibility';

import GreetingSection from '../../../components/GreetingSection';
import {
  getDailyVerseReference,
  getDailyVerseErrorMessage,
  type DailyVerseReference,
} from '../../../api/services/dailyVerseServices'; 

import {colors, common, typography, spacing, radius} from '../../../theme'
import CustomHeader from '@/components/CustomHeader';

type DailyVerse = {
  book_name: string;
  chapter: number;
  verse_start: number;
  verse_end: number;
  verses: { verse_num: number; verse_text: string }[];
};

// Adjust to your real values: what selectedVersion holds -> version_id in SQLite
const VERSION_IDS: Record<string, number> = {
  LSG: 1,
  Semeur: 2, // <-- check the real key and version_id
};



const dailyVerseImages = [
  require('../../../assets/bible.jpg'),
  require('../../../assets/pimage.jpg'),
  require('../../../assets/Timage.jpg'),
];

const getLocalDateKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

type AppRoute =
  | '/screens/VersionSelect'
  | '/screens/(tabs)/bible'
  | '/screens/(tabs)/Audios'
  | '/screens/(tabs)/Videos'
  | '/screens/(tabs)/Documents';

export default function HomeScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState('LSG');
  const [todayKey, setTodayKey] = useState(getLocalDateKey);
  const [verseReference, setVerseReference] = useState<DailyVerseReference | null>(null); // NEW
  const [dailyVerse, setDailyVerse] = useState<DailyVerse | null>(null);
  const [verseError, setVerseError] = useState<string | null>(null);
  const [verseLoading, setVerseLoading] = useState(true);
  const handleTabBarScroll = useTabBarScroll();
  const handleVersionChange = (version: string) => {
    setSelectedVersion(version);
  };
  const [year, month, day] = todayKey.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
  const dailyVerseImage = dailyVerseImages[dayNumber % dailyVerseImages.length];

  useEffect(() => {
    let midnightTimeout: ReturnType<typeof setTimeout>;

    const refreshDate = () => setTodayKey(getLocalDateKey());
    const scheduleMidnightRefresh = () => {
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
      ).getTime();

      midnightTimeout = setTimeout(() => {
        refreshDate();
        scheduleMidnightRefresh();
      }, Math.max(nextMidnight - Date.now() + 25, 25));
    };

    refreshDate();
    scheduleMidnightRefresh();

    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshDate();
      }
    });

    return () => {
      clearTimeout(midnightTimeout);
      appStateSubscription.remove();
    };
  }, []);


  useEffect(() => {
    let isActive = true;

    const loadReference = async () => {
      try {
        setVerseLoading(true);
        setVerseError(null);
        const reference = await getDailyVerseReference(todayKey);
        if (isActive) setVerseReference(reference);
      } catch (error) {
        console.warn('Daily verse reference failed:', error);
        if (isActive) {
          setVerseReference(null);
          setDailyVerse(null);
          setVerseError(getDailyVerseErrorMessage(error));
          setVerseLoading(false);
        }
      }
    };

    loadReference();
    return () => {
      isActive = false;
    };
  }, [todayKey]);

   // NEW B) text from SQLite, re-run when the translation changes
  useEffect(() => {
    if (!verseReference) return;
    let isActive = true;

    const loadVerseText = async () => {
      try {
        const versionId = VERSION_IDS[selectedVersion] ?? VERSION_IDS.LSG;

        const rows = await db.getAllAsync<{
          verse_num: number;
          verse_text: string;
          book_name: string;
        }>(
          `SELECT v.verse_num, v.verse_text, b.name AS book_name
           FROM verses v
           JOIN books b ON b.id = v.book_id
           WHERE v.version_id = ?
             AND v.book_id = ?
             AND v.chapter = ?
             AND v.verse_num BETWEEN ? AND ?
           ORDER BY v.verse_num ASC`,
          [
            versionId,
            Number(verseReference.book_code),
            verseReference.chapter,
            verseReference.verse_start,
            verseReference.verse_end,
          ]
        );

        if (!isActive) return;

        if (rows.length === 0) {
          setDailyVerse(null);
          setVerseError('Le verset du jour est introuvable dans cette traduction.');
          return;
        }

        setVerseError(null);
        setDailyVerse({
          book_name: rows[0].book_name,
          chapter: verseReference.chapter,
          verse_start: verseReference.verse_start,
          verse_end: verseReference.verse_end,
          verses: rows.map((r) => ({
            verse_num: r.verse_num,
            verse_text: r.verse_text.replace(/¶/g, '').trim(),
          })),
        });
      } catch (error) {
        console.error('Error loading daily verse from SQLite:', error);
        if (isActive) {
          setDailyVerse(null);
          setVerseError('Impossible de lire le verset du jour.');
        }
      } finally {
        if (isActive) setVerseLoading(false);
      }
    };

    loadVerseText();
    return () => {
      isActive = false;
    };
  }, [db, verseReference, selectedVersion]);

  // NEW: helpers for the JSX
  const verseRange = dailyVerse
    ? dailyVerse.verse_start === dailyVerse.verse_end
      ? `${dailyVerse.verse_start}`
      : `${dailyVerse.verse_start}-${dailyVerse.verse_end}`
    : '';
  const referenceLabel = dailyVerse
    ? `${dailyVerse.book_name} ${dailyVerse.chapter}:${verseRange}`
    : '';
  const isMultiVerse = (dailyVerse?.verses.length ?? 0) > 1;


  const cardTokens={
    backgroundColor: '#fff',
      iconBackground: '#a254551a',
      iconBorder: '#7E0C0E33',
      iconColor: colors.marone,
      titleColor: colors.textPrimary,
  };

  const features: Array<{
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    route: AppRoute;
    backgroundColor: string;
    iconBackground: string;
    iconColor: string;
    iconBorder: string;
    titleColor: string;
  }> = [
    {
      id: '1',
      title: 'La Bible',
      subtitle: 'Plongez dans les écritures saintes.',
      icon: 'book',
      route: '/screens/(tabs)/bible',
      backgroundColor: cardTokens.backgroundColor,
      iconBackground: cardTokens.iconBackground,
      iconBorder: cardTokens.iconBorder,
      iconColor: cardTokens.iconColor,
      titleColor: cardTokens.titleColor,
    },
    {
      id: '2',
      title: 'Enseignements\nAudio',
      subtitle: 'Écoutez la parole en déplacement.',
      icon: 'headset',
      route: '/screens/(tabs)/Audios',
      backgroundColor: cardTokens.backgroundColor,
      iconBackground: cardTokens.iconBackground,
      iconBorder: cardTokens.iconBorder,
      iconColor: cardTokens.iconColor,
      titleColor: cardTokens.titleColor,
    },
    {
      id: '3',
      title: 'Vidéos\nSacrées',
      subtitle: 'Sermons et réflexions visuelles.',
      icon: 'play-circle',
      route: '/screens/(tabs)/Videos',
      backgroundColor: cardTokens.backgroundColor,
      iconBackground: cardTokens.iconBackground,
      iconBorder: cardTokens.iconBorder,
      iconColor: cardTokens.iconColor,
      titleColor: cardTokens.titleColor,
    },
    {
      id: '4',
      title: 'Documents',
      subtitle: 'Ressources textuelles et études approfondies.',
      icon: 'folder-open',
      route: '/screens/(tabs)/Documents',
      backgroundColor: cardTokens.backgroundColor,
      iconBackground: cardTokens.iconBackground,
      iconBorder: cardTokens.iconBorder,
      iconColor: cardTokens.iconColor,
      titleColor: cardTokens.titleColor,
    },
  ];

  

  return (
      <View style={common.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.cream}
          translucent={false}
        />
  
        {/* ================= HEADER ================= */}
       <CustomHeader
        actions={[
          { icon: 'notifications', onPress: () => router.push('/screens/Notifications'), accessibilityLabel: 'notifications' },
        ]}
      />
  
        {/* ================= CONTENU ================= */}
        <ScrollView
          style={common.scrollView}
          contentContainerStyle={common.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
          onScroll={handleTabBarScroll}
          scrollEventThrottle={16}
        >
          <GreetingSection />
  
          {/* ----- VERSET DU JOUR ----- */}
          <TouchableOpacity
            activeOpacity={0.95}
            style={[common.card, styles.verseCard]}
          >
            <ImageBackground
              source={dailyVerseImage}
              resizeMode="cover"
              style={styles.verseBackground}
              imageStyle={styles.verseImage}
            >
              <LinearGradient
                colors={[
                  colors.overlay.light,
                  colors.overlay.medium,
                  colors.overlay.strong,
                ]}
                locations={[0, 0.48, 1]}
                style={styles.verseGradient}
              >
                <View style={styles.verseContent}>
                  <View style={[common.row, styles.verseLabelRow]}>
                    <Ionicons name="star" size={8} color={colors.gold} />
                    <Text style={typography.label}>VERSET DU JOUR</Text>
                  </View>
  
                  <Text style={[typography.quote, styles.verseText]}>
                    {dailyVerse
                      ? `“${dailyVerse.verses
                          .map((v) =>
                            isMultiVerse ? `${v.verse_num} ${v.verse_text}` : v.verse_text
                          )
                          .join(' ')}”`
                      : verseLoading
                      ? 'Chargement du verset...'
                      : verseError ?? 'Verset indisponible'}
                  </Text>
  
                  <Text style={typography.reference}>
                    {dailyVerse ? `${referenceLabel} →` : '→'}
                  </Text>
                </View>
              </LinearGradient>
            </ImageBackground>
          </TouchableOpacity>
  
          {/* ----- GRILLE DES 4 CARTES ----- */}
          <View style={common.grid}>
          {features.map((feature) => (
            <TouchableOpacity
              key={feature.id}
              activeOpacity={0.82}
              style={[
                common.gridItem,
                styles.featureCard,
                { backgroundColor: feature.backgroundColor },
              ]}
              onPress={() => router.push(feature.route)}
            >
              <View
                style={[
                  common.iconCircle,
                  styles.featureIcon,
                  {
                    backgroundColor: feature.iconBackground,
                    borderColor: feature.iconBorder,
                  },
                ]}
              >
                <Ionicons
                  name={feature.icon as any}
                  size={18}
                  color={feature.iconColor}
                />
              </View>

              <Text style={[typography.subheading, { color: feature.titleColor }]}>
                {feature.title}
              </Text>

              {!!feature.subtitle && (
                <Text
                  style={[
                    typography.textSmall,
                    
                    { color: feature.titleColor },
                  ]}
                  numberOfLines={4}
                  ellipsizeMode="tail"
                >
                  {feature.subtitle}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
  
          {/* Petit espace avant la tabBar native */}
          <View style={common.bottomSpace} />
        </ScrollView>
  
        {/* DRAWER — pas de bottom navigation ici, Expo Router gère la tabBar
        <AppDrawer
          visible={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          selectedVersion={selectedVersion}
          setSelectedVersion={handleVersionChange}
        /> */}
      </View>
    );
  }
  
  // Only what is specific to THIS screen
  const styles = StyleSheet.create({
    // Verse card
    verseCard: {
      minHeight: 300,
      marginTop: 9,
      marginBottom: 13,
    },
    verseBackground: { flex: 1 },
    verseImage: { borderRadius: radius.xl },
    verseGradient: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    verseContent: {
      flex: 1,
      justifyContent: 'flex-end',
      padding: spacing.xxl,
      paddingTop: 40,
      paddingBottom: spacing.xxxl,
    },
    verseLabelRow: {
      gap: 5,
      marginBottom: 10,
    },
    verseText: {
      marginBottom: spacing.lg,
    },
  
    // Feature cards
   featureCard: {
      minHeight: 160,       // was: height: 160
      paddingHorizontal: 13,
      paddingTop: 11,
      paddingBottom: 14,    // room at the bottom when the text is long
    },
    featureIcon: {
      marginBottom: spacing.sm,
      borderWidth: 1,
    },
    featureSubtitle: {
      fontSize: 14,
      lineHeight: 16,
      marginTop: 4,
      opacity: 0.75,
    },
  });
