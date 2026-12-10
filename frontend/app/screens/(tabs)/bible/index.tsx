import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import CustomHeader from '../../../../components/CustomHeader';
import { useSQLiteContext } from 'expo-sqlite';
import VersionDropdownMenu from '../../../../components/VersionDropdownMenu';
import { useTabBarScroll } from '../../../../components/tab-bar-visibility';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {colors, common, typography, spacing, radius} from '../../../../theme'

const SELECTED_BIBLE_VERSION_KEY = '@croire_obeir/selected_bible_version';

interface BibleBook {
  id: number;
  testament: string;
  name: string;
  short_name: string;
  chapter_count: number;
}

export default function BibleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); 
  const db = useSQLiteContext();

  const [currentVersion, setCurrentVersion] = useState('Louis Segond');
  const [books, setBooks] = useState<BibleBook[]>([]);
  const [activeTestament, setActiveTestament] = useState<'OT' | 'NT'>('OT');
  const [loading, setLoading] = useState<boolean>(true);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState('LSG');
  const handleTabBarScroll = useTabBarScroll();
  
  const isAvailableVersion = currentVersion === 'Louis Segond' || currentVersion === 'LSG 1910';

  console.log('Current Version:', selectedVersion);
  
  useEffect(() => {
    if (params.selectedVersion) {
      const selectedVersion = Array.isArray(params.selectedVersion)
        ? params.selectedVersion[0]
        : params.selectedVersion;

      const version = selectedVersion.toLowerCase().includes('semeur')
        ? 'LA_SEMEUR'
        : 'LSG';
      setSelectedVersion(version);
      setCurrentVersion(version === 'LSG' ? 'Louis Segond' : 'La Semeur');
      void AsyncStorage.setItem(SELECTED_BIBLE_VERSION_KEY, version).catch((error) => {
        console.warn('Could not save the selected Bible version:', error);
      });
    }
  }, [params.selectedVersion]);

  useEffect(() => {
    if (params.selectedVersion) return;

    void AsyncStorage.getItem(SELECTED_BIBLE_VERSION_KEY).then((savedVersion) => {
      if (savedVersion === 'LSG' || savedVersion === 'LA_SEMEUR') {
        setSelectedVersion(savedVersion);
        setCurrentVersion(savedVersion === 'LSG' ? 'Louis Segond' : 'La Semeur');
      }
    }).catch((error) => {
      console.warn('Could not load the selected Bible version:', error);
    });
  }, [params.selectedVersion]);

  useEffect(() => {
    const fetchAllBooks = async () => {
      try {
        setLoading(true);
        const sqlQuery = `
          SELECT id, testament, name, short_name, chapter_count 
          FROM books 
          ORDER BY id ASC;
        `;
        const allRows = await db.getAllAsync<BibleBook>(sqlQuery, []);
        setBooks(allRows);
      } catch (error) {
        console.error("Error query execution on books table:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAllBooks();
  }, [db]);

  const filteredBooks = books.filter((book) => {
    if (activeTestament === 'OT') {
      return book.id <= 39;
    } else {
      return book.id > 39;
    }
  });

  const handleBookPress = (bookId: number, bookName: string, chapterCount: number) => {
    console.log(`Navigating to book: ${bookName} (ID: ${bookId})`);
    router.push({
      pathname: '/screens/(tabs)/bible/chapters',
      params: { 
        bookId: bookId.toString(), 
        bookName: bookName,
        chapterCount: chapterCount
      }
    });
  };

  const handleVersionChange = (version: string) => {
    setSelectedVersion(version);
    setCurrentVersion(version === 'LSG' ? 'Louis Segond' : version);
    void AsyncStorage.setItem(SELECTED_BIBLE_VERSION_KEY, version).catch((error) => {
      console.warn('Could not save the selected Bible version:', error);
    });
  };

  return (
    <View style={common.container}>
        <CustomHeader 
        left={{ icon: 'arrow-back', onPress: () => router.push('/screens/(tabs)/Home') }}
        />

        {loading ? (
          <View style={styles.centeredState}>
            <ActivityIndicator size="large" color="#0a2d55" />
            <Text style={styles.loadingText}>Chargement des livres...</Text>
          </View>
        ) : selectedVersion === 'LA_SEMEUR' ? (
          <View style={styles.centeredState}>
            <Ionicons name="cloud-download-outline" size={48} color="#8a99ad" style={{ marginBottom: 12 }} />
            <Text style={styles.comingSoonTitle}>Bientôt disponible</Text>
            <Text style={styles.comingSoonText}>
              La version « {currentVersion} » sera ajoutée dans une prochaine mise à jour.
            </Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            onScroll={handleTabBarScroll}
            scrollEventThrottle={16}
          >
            {/* Segmented Control Switch */}
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[styles.toggleTab, activeTestament === 'OT' && styles.activeToggleTab]}
                onPress={() => setActiveTestament('OT')}
                activeOpacity={0.9}
              >
                <Text style={[styles.toggleText, activeTestament === 'OT' && styles.activeToggleText]}>
                  Ancien Testament
                </Text>
               
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.toggleTab, activeTestament === 'NT' && styles.activeToggleTab]}
                onPress={() => setActiveTestament('NT')}
                activeOpacity={0.9}
              >
                <Text style={[styles.toggleText, activeTestament === 'NT' && styles.activeToggleText]}>
                  Nouveau{'\n'}Testament
                </Text>
                
              </TouchableOpacity>
            </View>

            <Text style={typography.heading}>
              {activeTestament === 'OT' ? 'Le Pentateuque' : 'Le Nouveau Testament'}
            </Text>
            <Text style={[typography.textMedium, { marginBottom: 20, marginTop:10 }]}>
              {activeTestament === 'OT' 
                ? 'Les cinq livres de Moïse, fondant la loi et l’histoire des origines du peuple de l’alliance.' 
                : 'Les livres qui racontent la vie de Jésus et l’histoire de l’Église.'}
            </Text>

            {/* Books List */}
           <View style={styles.booksContainer}>
                {filteredBooks.map((book) => (
                  <TouchableOpacity
                    key={book.id}
                    style={common.listCard}
                    onPress={() => handleBookPress(book.id, book.name, book.chapter_count)}
                    activeOpacity={0.7}
                  >
                    <Text style={[typography.subheading, styles.bookName]}>{book.name}</Text>

                    <View style={common.badge}>
                      <Text style={typography.badge}>
                        {book.chapter_count} {book.chapter_count > 1 ? 'chapitres' : 'chapitre'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

            <View style={styles.bottomPadding} />
          </ScrollView>
        )}
      
    
      {/* <AppDrawer 
      visible={drawerVisible} 
      onClose={() => setDrawerVisible(false)} 
      selectedVersion={selectedVersion}
      setSelectedVersion={handleVersionChange}
      /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff'
  },
  bg: { 
    flex: 1 
  },
  scrollContent: { 
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 100,
  },
  bottomPadding: { 
    height: 30 
  },

  centeredState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },

  // Segmented Toggle Switch
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#ebebeb',
    borderRadius: 30,
    padding: 5,
    marginBottom: 24,
  },
  
  toggleTab: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: 10,
  borderRadius: radius.lg,
  borderWidth: 1,
  borderColor: 'transparent',        // reserves the border space so the tab doesn't jump when active
  },

  activeToggleTab: {
  backgroundColor: colors.maroneTint,   // #7E0C0E1A, same as the badge
  borderColor: colors.maroneBorder,     // #7E0C0E33
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5c6470',
    textAlign: 'center',
  },
  activeToggleText: {
    color: colors.marone,
  },
 

  // Titles
  collectionTitle: { 
    color: '#28467b', 
    fontFamily: 'serif', 
    fontStyle: 'normal', 
    fontSize: 30, 
    fontWeight: '700', 
    marginBottom: 8,
  },
  collectionDescription: { 
    color: '#596170', 
    fontSize: 15, 
    lineHeight: 22, 
    marginBottom: 20,
  },

  // Book Cards
  booksContainer: {
    gap: 16, 
  },
  bookCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    justifyContent: 'space-between',
  },
  bookHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  bookIndex: { 
    color: colors.marone, 
    fontSize: 13, 
    fontWeight: '800', 
    letterSpacing: 0.8,
  },
  
  
  
  bookName: {
    flex: 1,          // lets long names wrap instead of pushing the pill out
    marginRight: 12,
  },
  bookFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookChapters: {
    fontSize: 15,
    color: '#556070',
    fontWeight: '500',
  },
  bookArrow: { 
    width: 36, 
    height: 36, 
    borderRadius: 18, 
    backgroundColor: '#f0ede6', 
    alignItems: 'center', 
    justifyContent: 'center',
  },

  comingSoonTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0a2d55',
    marginBottom: 6,
    textAlign: 'center',
  },
  comingSoonText: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },

   
  
});