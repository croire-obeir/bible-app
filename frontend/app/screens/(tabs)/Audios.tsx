
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import YoutubePlayer from 'react-native-youtube-iframe';
import { useTabBarScroll } from '../../../components/tab-bar-visibility';
import CustomHeader from '../../../components/CustomHeader';
import {
 fetchMediaClasses,
  fetchMediaPage,
  fetchNewMedia,
  getMediaErrorMessage,
  getYouTubeUrl,
  MediaItem,
} from '../../../api/services/mediaServices';
import { useNotifications } from '@/context/NotificationContext';
import { colors, common, fonts, typography } from '@/theme';

const PAGE_SIZE = 10;

function formatPublishedDate(value: string): string {
  const date = new Date(value.replace(' ', 'T'));

  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AudiosScreen() {

  const {
    hasNewAudios,
    lastSeenAudioId,
    markMediaSeen,
  } = useNotifications();

  const handleTabBarScroll = useTabBarScroll();
  const scrollViewRef = useRef<ScrollView>(null);

  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [audios, setAudios] = useState<MediaItem[]>([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [classesError, setClassesError] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [retry, setRetry] = useState(0);
  const [newAudios, setNewAudios] = useState<MediaItem[]>([]);
  const [newAudiosLoading, setNewAudiosLoading] = useState(false);
  const [newAudiosError, setNewAudiosError] = useState('');

  const router = useRouter();

  // Only the selected video's card displays the active player.
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(
    null
  );

  // Fetch categories.
  useEffect(() => {
    let active = true;

    setClassesLoading(true);
    setClassesError('');

    fetchMediaClasses('audios')
      .then((result) => {
        if (!active) return;

        setClasses(result);

        setSelectedClass((current) =>
          current && result.includes(current)
            ? current
            : result[0] ?? ''
        );
      })
      .catch((error: unknown) => {
        if (active) {
          setClassesError(
            getMediaErrorMessage(
              error,
              'Impossible de récupérer les catégories.'
            )
          );
        }
      })
      .finally(() => {
        if (active) setClassesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retry]);

  useEffect(() => {
    if (!hasNewAudios || lastSeenAudioId === null) {
      return;
    }

    let isActive = true;

    const loadNewAudios = async () => {
      try {
        setNewAudiosLoading(true);
        setNewAudiosError('');

        console.log('Fetching new audios after ID:', lastSeenAudioId);

        const result = await fetchNewMedia('audios', lastSeenAudioId);

        if (!isActive) return;

        console.log('New audios retrieved:', result.length);
        console.log('Retrieved audios:', result);

        setNewAudios(result);

        // Finish loading before updating notification state.
        setNewAudiosLoading(false);

        console.log('Marking audios as seen...');

        try {
          await markMediaSeen('audios');
        } catch (error) {
          console.error('Error updating audio marker:', error);
        }

      } catch (error) {
        console.error('NEW AUDIOS FETCH ERROR:', error);

        if (!isActive) return;

        setNewAudiosError(
          getMediaErrorMessage(
            error,
            'Impossible de récupérer les nouveaux audios.'
          )
        );
      } finally {
        if (isActive) {
          setNewAudiosLoading(false);
        }
      }
    };

    void loadNewAudios();

    return () => {
      isActive = false;
    };
  }, [hasNewAudios, lastSeenAudioId, markMediaSeen]);

  // Fetch the first page whenever the selected category changes.
  useEffect(() => {
    if (!selectedClass) {
      setAudios([]);
      setPage(0);
      setTotalPages(0);
      setPlayingAudioId(null);
      return;
    }



    let active = true;

    setLoading(true);
    setMediaError('');
    setAudios([]);
    setPage(0);
    setPlayingAudioId(null);

    fetchMediaPage('audios', selectedClass, 1, PAGE_SIZE)
      .then((result) => {
        if (!active) return;

        setAudios(result.data);
        setPage(result.pagination.page);
        setTotalPages(result.pagination.totalPages);
      })
      .catch((error: unknown) => {
        if (active) {
          setMediaError(
            getMediaErrorMessage(
              error,
              'Impossible de récupérer les audios.'
            )
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedClass, retry]);

  // Load additional pages.
  const loadMore = useCallback(async () => {
    if (
      !selectedClass ||
      loadingMore ||
      loading ||
      page >= totalPages
    ) {
      return;
    }

    setLoadingMore(true);
    setMediaError('');

    try {
      const result = await fetchMediaPage(
        'audios',
        selectedClass,
        page + 1,
        PAGE_SIZE
      );

      setAudios((current) => [...current, ...result.data]);
      setPage(result.pagination.page);
      setTotalPages(result.pagination.totalPages);
    } catch (error) {
      setMediaError(
        getMediaErrorMessage(
          error,
          'Impossible de charger la suite.'
        )
      );
    } finally {
      setLoadingMore(false);
    }
  }, [
    loading,
    loadingMore,
    page,
    selectedClass,
    totalPages,
  ]);

  

  // Activate or deactivate playback in the selected card.
  const openAudio = useCallback((item: MediaItem) => {
    setPlayingAudioId((current) =>
      current === item.youtube_video_id
        ? null
        : item.youtube_video_id
    );
  }, []);

  // Open the corresponding YouTube video for comments.
  const openYouTubeComments = useCallback(
    async (item: MediaItem) => {
      try {
        await WebBrowser.openBrowserAsync(
          getYouTubeUrl(item.youtube_video_id)
        );
      } catch {
        setMediaError("Impossible d'ouvrir YouTube.");
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      return () => {
        setNewAudios([]);
        setNewAudiosError('');
        setNewAudiosLoading(false);
        setPlayingAudioId(null);
      };
    }, [])
  );

  return (
    <View style={common.container}>
     <CustomHeader
      left={{ icon: 'arrow-back', onPress: () => router.back() }} 
      actions={[
        { icon: 'headset', label: 'Audios', },
      ]}
     />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleTabBarScroll}
        scrollEventThrottle={16}
      >
        {/* Page introduction */}
        <View style={common.eyebrowRow}>
          <View style={common.eyebrowLine} />
          <Text style={common.eyebrow}>ÉCOUTER & MÉDITER</Text>
        </View>

        <Text style={typography.heading}>
          Enseignements Audio
        </Text>

        <Text style={typography.textMedium}>
          Des paroles inspirantes et des enseignements bibliques à
          écouter où que vous soyez.
        </Text>


        {/* New audios section */}
        {(newAudiosLoading || newAudiosError || newAudios.length > 0) && (
          <View style={{ marginTop: 20 }}>

            <View style={[typography.subheading, common.sectionHeading]}>
              <View>
                <Text style={typography.subheading}>
                  Nouveautés
                </Text>

                <Text style={typography.textSmall}>
                  {newAudiosLoading
                    ? 'Chargement des nouveaux audios…'
                    : `${newAudios.length} nouveaux ${newAudios.length > 1 ? 'enseignements' : 'enseignement'
                    }`}
                </Text>
              </View>

              <View style={styles.headingIcon}>
                <Ionicons
                  name="sparkles-outline"
                  size={19}
                  color="#A88632"
                />
              </View>
            </View>

            {newAudiosLoading && (
              <View style={styles.inlineLoading}>
                <ActivityIndicator color="#A88632" />
                <Text style={typography.textSmall}>
                  Chargement des nouveautés…
                </Text>
              </View>
            )}

            {!!newAudiosError && (
              <View style={styles.notice}>
                <Text style={styles.noticeText}>{newAudiosError}</Text>
              </View>
            )}

            {newAudios.map((audio) => {
              const isActive =
                playingAudioId === audio.youtube_video_id;

              return (
                <View
                  key={audio.youtube_video_id}
                  style={common.inlineMediaCard}
                >
                  <View style={styles.inlinePlayerWrap}>
                    {isActive ? (
                      <YoutubePlayer
                        height={220}
                        videoId={audio.youtube_video_id}
                        play={true}
                        onChangeState={(state:string) => {
                          if (state === 'ended') {
                            setPlayingAudioId(null);
                          }
                        }}
                      />
                    ) : (
                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => openAudio(audio)}
                      >
                        <ImageBackground
                          source={
                            audio.thumbnail
                              ? { uri: audio.thumbnail }
                              : require('../../../assets/pimage.jpg')
                          }
                          style={styles.inlinePlayerImage}
                          imageStyle={styles.inlinePlayerImageRadius}
                        >
                          <LinearGradient
                            colors={[
                              'rgba(8,24,48,0.02)',
                              'rgba(8,24,48,0.88)',
                            ]}
                            style={styles.inlinePlayerGradient}
                          >
                            <View style={styles.inlinePlayButton}>
                              <Ionicons
                                name="play"
                                size={24}
                                color="#12294B"
                              />
                            </View>
                          </LinearGradient>
                        </ImageBackground>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.inlineMediaInfo}>
                    <View style={styles.inlineMediaText}>
                      <Text style={typography.textMediumNavy} numberOfLines={2}>
                        {audio.title}
                      </Text>

                      <Text style={[typography.textSmall, {marginTop:5}]}>
                        {audio.classification}
                        {formatPublishedDate(audio.published_at)
                          ? ` · ${formatPublishedDate(audio.published_at)}`
                          : ''}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => openYouTubeComments(audio)}
                      style={styles.inlineCommentsButton}
                    >
                      <Ionicons
                        name="logo-youtube"
                        size={19}
                        color="#FFFFFF"
                      />

                      <Text style={styles.inlineCommentsText}>
                        commenter sur YouTubee
                      </Text>

                      <Ionicons
                        name="open-outline"
                        size={16}
                        color="#FFFFFF"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}


        
        {/* Category heading */}
        <View style={common.sectionHeading}>
          <View>
            <Text style={typography.subheading}>
              Explorer par thème
            </Text>
            <Text style={typography.textSmall}>
              Trouvez une voix qui vous inspire
            </Text>
          </View>

          <View style={styles.headingIcon}>
            <Ionicons
              name="headset-outline"
              size={18}
              color="#A88632"
            />
          </View>
        </View>

        {/* Category filters */}
        {classesLoading ? (
          <View style={styles.inlineLoading}>
            <ActivityIndicator color="#A88632" />
            <Text style={typography.textSmall}>
              Chargement des thèmes…
            </Text>
          </View>
        ) : classesError ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{classesError}</Text>
            <TouchableOpacity
              onPress={() => setRetry((value) => value + 1)}
            >
              <Text style={styles.retryText}>Réessayer</Text>
            </TouchableOpacity>
          </View>
        ) : classes.length === 0 ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Aucune catégorie audio disponible pour le moment.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={common.categoryList}
          >
            {classes.map((item) => {
              const active = item === selectedClass;

              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => setSelectedClass(item)}
                  style={[
                    common.categoryChip,
                    active && common.categoryChipActive,
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      common.categoryText,
                      active && common.categoryTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item}
                  </Text>

                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={15}
                      color="#F4D787"
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {/* Collection heading */}
        <View style={styles.sectionHeadingList}>
          <View>
            <Text style={typography.subheading}>
              {selectedClass || 'La collection'} 
            </Text>

            <Text style={typography.textSmall}>
              {loading
                ? 'Mise à jour de la collection…'
                : `${audios.length} ${
                    audios.length > 1
                      ? 'enseignements affichés'
                      : 'enseignement affiché'
                  }`}
            </Text>
          </View>

          <View style={styles.headingIcon}>
            <Ionicons
              name="library-outline"
              size={19}
              color="#A88632"
            />
          </View>
        </View>

        {/* Loading */}
        {loading && (
          <View style={styles.loadingPanel}>
            <ActivityIndicator size="large" color="#A88632" />
            <Text style={typography.textSmall}>
              Nous préparons votre sélection…
            </Text>
          </View>
        )}

        {/* Error */}
        {!!mediaError && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{mediaError}</Text>
            <TouchableOpacity
              onPress={() => setRetry((value) => value + 1)}
            >
              <Text style={styles.retryText}>Réessayer</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Empty state */}
        {!loading &&
          !mediaError &&
          audios.length === 0 &&
          !!selectedClass && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="musical-notes-outline"
                  size={24}
                  color="#9C7B2E"
                />
              </View>

              <Text style={styles.emptyTitle}>
                 Collection en préparation
              </Text>

              <Text style={styles.emptyText}>
                Aucun audio trouvé dans cette catégorie pour le moment.
              </Text>
            </View>
          )}

        {/* Audio cards with inline playback */}
        {!loading &&
          audios.map((audio) => {
            const isActive =
              playingAudioId === audio.youtube_video_id;

            return (
              <View
                key={audio.youtube_video_id}
                style={common.inlineMediaCard}
              >
                {/* Thumbnail or embedded player */}
                <View style={styles.inlinePlayerWrap}>
                  {isActive ? (
                    <YoutubePlayer
                      height={220}
                      videoId={audio.youtube_video_id}
                      play={true}
                      onChangeState={(state:string) => {
                        if (state === 'ended') {
                          setPlayingAudioId(null);
                        }
                      }}
                    />
                  ) : (
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => openAudio(audio)}
                      accessibilityRole="button"
                      accessibilityLabel={`Lire ${audio.title}`}
                    >
                      <ImageBackground
                        source={
                          audio.thumbnail
                            ? { uri: audio.thumbnail }
                            : require('../../../assets/pimage.jpg')
                        }
                        style={styles.inlinePlayerImage}
                        imageStyle={styles.inlinePlayerImageRadius}
                      >
                        <LinearGradient
                          colors={[
                            'rgba(8,24,48,0.02)',
                            'rgba(8,24,48,0.88)',
                          ]}
                          style={styles.inlinePlayerGradient}
                        >
                          <View style={styles.inlinePlayButton}>
                            <Ionicons
                              name="play"
                              size={24}
                              color="#12294B"
                            />
                          </View>
                        </LinearGradient>
                      </ImageBackground>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Title and metadata */}
                <View style={styles.inlineMediaInfo}>
                  <View style={styles.inlineMediaText}>
                    <Text
                      style={typography.textMediumNavy}
                      numberOfLines={2}
                    >
                      {audio.title}
                    </Text>

                    <Text
                      style={[typography.textSmall, {marginTop:5}]}
                      numberOfLines={2}
                    >
                      {audio.classification}
                      {formatPublishedDate(audio.published_at)
                        ? `  ·  ${formatPublishedDate(
                            audio.published_at
                          )}`
                        : ''}
                    </Text>
                  </View>

                  {/* Comments button for this specific video */}
                  <TouchableOpacity
                    onPress={() => openYouTubeComments(audio)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={`Voir les commentaires de ${audio.title} sur YouTube`}
                    style={styles.inlineCommentsButton}
                  >
                    <Ionicons
                      name="logo-youtube"
                      size={19}
                      color="#FFFFFF"
                    />

                    <Text style={styles.inlineCommentsText}>
                       commenter sur YouTube
                    </Text>

                    <Ionicons
                      name="open-outline"
                      size={16}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

        {/* Load more */}
        {!loading && page < totalPages && (
          <TouchableOpacity
            style={styles.loadMoreButton}
            onPress={loadMore}
            disabled={loadingMore}
            activeOpacity={0.8}
          >
            {loadingMore ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.loadMoreText}>
                  Charger plus d’audios
                </Text>
                <Ionicons
                  name="arrow-down"
                  size={16}
                  color="#FFFFFF"
                />
              </>
            )}
          </TouchableOpacity>
        )}

        {/* End of collection */}
        {!loading &&
          page > 0 &&
          page >= totalPages &&
          audios.length > 0 && (
            <Text style={styles.endNote}>
              Vous êtes à jour sur cette collection.
            </Text>
          )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 130 },
  
  sectionHeadingList: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 13 },
  headingIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#F1EBDD', alignItems: 'center', justifyContent: 'center' }, 
  inlineLoading: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10 },
  
  loadingPanel: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notice: { padding: 15, backgroundColor: '#FFF8E7', borderColor: '#F0DDAA', borderWidth: 1, borderRadius: 14, gap: 8, marginTop: 10 },
  noticeText: { color: '#725C2D', fontSize: 12, lineHeight: 19, fontFamily:fonts.serif },
  retryText: { color: '#102B50', fontWeight: '800', fontSize: 13 },
  emptyState: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 18, padding: 24, borderWidth: 1, borderColor: '#ECEAE4' },
  emptyIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#F5F0E3', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  emptyTitle: { color: '#102B50', fontWeight: '700', fontSize: 15 },
  emptyText: { color: '#8993A1', fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 5 },
  
  loadMoreButton: { minHeight: 48, marginTop: 7, borderRadius: 14, backgroundColor: '#102B50', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 9 },
  loadMoreText: { color: '#fff', fontSize: 13, fontFamily:fonts.sansSemiBold },
  endNote: { color: '#9BA3AE', fontSize: 11, textAlign: 'center', marginTop: 14 },
  bottomPadding: { height: 20 },
  

inlinePlayerWrap: {
  width: '100%',
  overflow: 'hidden',
  backgroundColor: '#081830',
},

inlinePlayerImage: {
  width: '100%',
  height: 220,
  justifyContent: 'center',
},

inlinePlayerImageRadius: {
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
},

inlinePlayerGradient: {
  flex: 1,
  justifyContent: 'center',
  padding: 18,
},

inlinePlayButton: {
  alignSelf: 'center',
  width: 56,
  height: 56,
  borderRadius: 28,
  backgroundColor: '#F6D984',
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 2,
  borderColor: '#FFFFFF',
},



inlineMediaInfo: {
  padding: 14,
  gap: 12,
},

inlineMediaText: {
  gap: 5,
},

inlineCommentsButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  backgroundColor: colors.marone,
  paddingVertical: 13,
  paddingHorizontal: 12,
  borderRadius: 10,
  alignSelf: 'stretch',
},

inlineCommentsText: {
  color: '#FFFFFF',
  fontSize: 13,
  flexShrink: 1,
  fontFamily:fonts.sansSemiBold
},
});
