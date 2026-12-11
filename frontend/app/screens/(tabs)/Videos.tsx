
import React, { useCallback, useEffect,  useRef, useState } from 'react';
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
import Header from '../../../components/CustomHeader';
import {
   fetchMediaClasses,
  fetchMediaPage,
  fetchNewMedia,
  getMediaErrorMessage,
  getYouTubeUrl,
  MediaItem,
} from '../../../api/services/mediaServices';

// import { useNotifications } from '../../../components/notification-context';
import { useNotifications } from '@/context/NotificationContext';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, common, fonts, typography } from '@/theme';
import CustomHeader from '../../../components/CustomHeader';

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



export default function VideosScreen() {
 const {
   hasNewVideos,
   lastSeenVideoId,
   markMediaSeen,
   refreshNotifications,
 } = useNotifications();

const inspectAsyncStorage = async () => {
  const keys = await AsyncStorage.getAllKeys();
  const values = await AsyncStorage.multiGet(keys);

  console.log('ASYNC STORAGE:', Object.fromEntries(values));
};

  const handleTabBarScroll = useTabBarScroll();
  const scrollViewRef = useRef<ScrollView>(null);

  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [videos, setVideos] = useState<MediaItem[]>([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [classesError, setClassesError] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [retry, setRetry] = useState(0);

  const [newVideos, setNewVideos] = useState<MediaItem[]>([]);
  const [newVideosLoading, setNewVideosLoading] = useState(false);
  const [newVideosError, setNewVideosError] = useState('');
  const router = useRouter();

  // ID of the video currently playing inline.
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    setClassesLoading(true);
    setClassesError('');

    fetchMediaClasses('videos')
      .then((result) => {
        if (!active) return;

        setClasses(result);
        setSelectedClass((current) =>
          current && result.includes(current) ? current : result[0] ?? ''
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
  if (!hasNewVideos || lastSeenVideoId === null) {
    return;
  }

  let isActive = true;

  const loadNewVideos = async () => {
    try {
      setNewVideosLoading(true);
      setNewVideosError('');

      console.log('Fetching new videos after ID:', lastSeenVideoId);

      const result = await fetchNewMedia('videos', lastSeenVideoId);

      if (!isActive) return;

      console.log('New videos retrieved:', result.length);
      console.log('Retrieved videos:', result);

      setNewVideos(result);

      // Finish loading before updating notification state.
      setNewVideosLoading(false);

      console.log('Marking videos as seen...');

      try {
        await markMediaSeen('videos');
      } catch (error) {
        console.error('Error updating video marker:', error);
      }

    } catch (error) {
      console.error('NEW VIDEOS FETCH ERROR:', error);

      if (!isActive) return;

      setNewVideosError(
        getMediaErrorMessage(
          error,
          'Impossible de récupérer les nouvelles vidéos.'
        )
      );
    } finally {
      if (isActive) {
        setNewVideosLoading(false);
      }
    }
  };

  void loadNewVideos();

  return () => {
    isActive = false;
  };
}, [hasNewVideos, lastSeenVideoId, markMediaSeen]);

  useEffect(() => {
    if (!selectedClass) {
      setVideos([]);
      setPage(0);
      setTotalPages(0);
      setPlayingVideoId(null);
      return;
    }

    let active = true;

    setLoading(true);
    setMediaError('');
    setVideos([]);
    setPage(0);
    setPlayingVideoId(null);

    fetchMediaPage('videos', selectedClass, 1, PAGE_SIZE)
      .then((result) => {
        if (!active) return;

        setVideos(result.data);
        setPage(result.pagination.page);
        setTotalPages(result.pagination.totalPages);
      })
      .catch((error: unknown) => {
        if (active) {
          setMediaError(
            getMediaErrorMessage(
              error,
              'Impossible de récupérer les vidéos.'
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
        'videos',
        selectedClass,
        page + 1,
        PAGE_SIZE
      );

      setVideos((current) => [...current, ...result.data]);
      setPage(result.pagination.page);
      setTotalPages(result.pagination.totalPages);
    } catch (error) {
      setMediaError(
        getMediaErrorMessage(error, 'Impossible de charger la suite.')
      );
    } finally {
      setLoadingMore(false);
    }
  }, [loading, loadingMore, page, selectedClass, totalPages]);

  // Tap once to play inline; tap the same card again to close it.
  const openVideo = useCallback((item: MediaItem) => {
    setPlayingVideoId((current) =>
      current === item.youtube_video_id ? null : item.youtube_video_id
    );
    setMediaError('');
  }, []);

  // Open the corresponding YouTube video to view or post comments.
  const openYouTubeComments = useCallback(async (item: MediaItem) => {
    try {
      await WebBrowser.openBrowserAsync(
        getYouTubeUrl(item.youtube_video_id)
      );
    } catch {
      setMediaError("Impossible d'ouvrir YouTube.");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setNewVideos([]);
        setNewVideosError('');
        setNewVideosLoading(false);
      };
    }, [])
  );

useEffect(() => {
  const checkVideoMarker = async () => {
    try {
      const marker = await AsyncStorage.getItem('lastSeenVideoId');

      console.log('LAST SEEN VIDEO ID (AsyncStorage):', marker);

      console.log(
        'Compare this with SELECT MAX(id) FROM videos in MySQL'
      );
    } catch (error) {
      console.error('Error checking video marker:', error);
    }
  };

  void checkVideoMarker();
}, []);

  return (
    <View style={common.container}>
      <CustomHeader
      left={{ icon: 'arrow-back', onPress: () => router.back() }} 
      actions={[
        { icon: 'play-circle', label: 'Vidéos', },
      ]}
      />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleTabBarScroll}
        scrollEventThrottle={16}
      >
        <View style={common.eyebrowRow}>
          <View style={common.eyebrowLine} />
          <Text style={common.eyebrow}>LA MÉDIATHÈQUE</Text>
        </View>

        <Text style={typography.heading}>Vidéos Sacrées.</Text>

        <Text style={typography.textMedium}>
          Enseignements, témoignages et découvertes bibliques pour nourrir
          votre foi, à votre rythme.
        </Text>
         
        {/* New vidéos section */}
        {(newVideosLoading || newVideosError || newVideos.length > 0) && (
          <View style={{ marginTop: 20 }}>

            <View style={[typography.subheading, common.sectionHeading]}>
              <View>
                <Text style={typography.subheading}>
                  Nouveautés
                </Text>

                <Text style={typography.textSmall}>
                  {newVideosLoading
                    ? 'Chargement des nouveaux vidéos…'
                    : `${newVideos.length} nouveaux ${newVideos.length > 1 ? 'enseignements' : 'enseignement'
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

            {newVideosLoading && (
              <View style={styles.inlineLoading}>
                <ActivityIndicator color="#A88632" />
                <Text style={typography.textSmall}>
                  Chargement des nouveautés…
                </Text>
              </View>
            )}

            {!!newVideosError && (
              <View style={styles.notice}>
                <Text style={styles.noticeText}>{newVideosError}</Text>
              </View>
            )}

            {newVideos.map((video) => {
              const isActive =
                playingVideoId === video.youtube_video_id;

              return (
                <View
                  key={video.youtube_video_id}
                  style={common.inlineMediaCard}
                >
                  <View style={styles.inlinePlayerWrap}>
                    {isActive ? (
                      <YoutubePlayer
                        height={220}
                        videoId={video.youtube_video_id}
                        play={true}
                        onChangeState={(state:string) => {
                          if (state === 'ended') {
                            setPlayingVideoId(null);
                          }
                        }}
                      />
                    ) : (
                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => openVideo(video)}
                      >
                        <ImageBackground
                          source={
                            video.thumbnail
                              ? { uri: video.thumbnail }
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
                        {video.title}
                      </Text>

                      <Text style={[typography.textSmall, {marginTop:5}]}>
                        {video.classification}
                        {formatPublishedDate(video.published_at)
                          ? ` · ${formatPublishedDate(video.published_at)}`
                          : ''}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => openYouTubeComments(video)}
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

         {/* Media cards */}
        <View style={common.sectionHeading}>
          <View>
            <Text style={typography.subheading}>
              Explorer par thème
            </Text>
            <Text style={typography.textSmall}>
              Choisissez une collection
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
              Aucune catégorie vidéo disponible pour le moment.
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
                : `${videos.length} ${videos.length > 1
                  ? 'vidéos affichées'
                  : 'vidéo affichée'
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

        {!loading &&
          !mediaError &&
          videos.length === 0 &&
          !!selectedClass && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="videocam-outline"
                  size={24}
                  color="#9C7B2E"
                />
              </View>

              <Text style={styles.emptyTitle}>
                Collection en préparation
              </Text>

              <Text style={styles.emptyText}>
                Aucune vidéo trouvée dans cette catégorie pour le moment.
              </Text>
            </View>
          )}


        {/* Video cards with inline playback */}
        {!loading &&
        videos.map((video) => {
          const isActive =
            playingVideoId === video.youtube_video_id;

          return (
            <View
              key={video.youtube_video_id}
              style={common.inlineMediaCard}
            >
              {isActive ? (
                <View style={styles.inlinePlayerWrap}>
                  <YoutubePlayer
                    height={220}
                    videoId={video.youtube_video_id}
                    play={true}
                    onChangeState={(state:string) => {
                      if (state === 'ended') {
                        setPlayingVideoId(null);
                      }
                    }}
                  />
                </View>
              ) : (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => openVideo(video)}
                  accessibilityRole="button"
                  accessibilityLabel={`Lire ${video.title}`}
                >
                  <ImageBackground
                    source={
                      video.thumbnail
                        ? { uri: video.thumbnail }
                        : require('../../../assets/pimage.jpg')
                    }
                    style={styles.inlinePlayerImage}
                    imageStyle={styles.inlinePlayerImageRadius}
                  >
                    <LinearGradient
                      colors={[
                        'rgba(8,24,48,0.04)',
                        'rgba(8,24,48,0.88)',
                      ]}
                      style={styles.inlinePlayerGradient}
                    >
                      <View style={styles.inlinePlayButton}>
                        <Ionicons
                          name="play"
                          size={22}
                          color="#12294B"
                        />
                      </View>
                    </LinearGradient>
                  </ImageBackground>
                </TouchableOpacity>
              )}

              {/* Title and metadata */}
              <View style={styles.inlineMediaInfo}>
                <View style={styles.inlineMediaText}>
                  <Text style={typography.textMediumNavy} numberOfLines={2}>
                    {video.title}
                  </Text>

                  <Text style={[typography.textSmall, { marginTop: 5 }]}>
                    {video.classification}
                    {formatPublishedDate(video.published_at)
                      ? ` · ${formatPublishedDate(video.published_at)}`
                      : ''}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => openYouTubeComments(video)}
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
                  Charger plus de vidéos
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
        
        {/* Load more */}
        {!loading &&
          page > 0 &&
          page >= totalPages &&
          videos.length > 0 && (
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

