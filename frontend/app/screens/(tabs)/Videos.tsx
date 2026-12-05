import { Colors } from '@/constants/theme';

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
import { useFocusEffect } from 'expo-router';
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

import { useNotifications } from '../../../components/notification-context';

import AsyncStorage from '@react-native-async-storage/async-storage';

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
    <View style={styles.container}>
      <Header title="Vidéos Sacrées" />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleTabBarScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowLine} />
          <Text style={styles.eyebrow}>LA MÉDIATHÈQUE</Text>
        </View>

        <Text style={styles.pageTitle}>Vidéos Sacrées</Text>

        <Text style={styles.intro}>
          Enseignements, témoignages et découvertes bibliques pour nourrir
          votre foi, à votre rythme.
        </Text>

        {/* Nouveautés */}
        
        {/* Nouveautés */}
        {(newVideosLoading || newVideos.length > 0 || newVideosError !== '') && (
          <View style={styles.newVideosSection}>
            <View style={styles.newVideosHeader}>
              <Text style={styles.newVideosTitle}>Nouveautés</Text>

              {newVideos.length > 0 && (
                <Text style={styles.newVideosCount}>
                  {newVideos.length}
                </Text>
              )}
            </View>

            {newVideosLoading && (
              <ActivityIndicator size="small" color={Colors.light.primary} />
            )}

            {newVideosError !== '' && (
              <View style={styles.notice}>
                <Text style={styles.noticeText}>{newVideosError}</Text>
              </View>
            )}

            {!newVideosLoading && newVideos.map((video) => {
              const isActive =
                playingVideoId === video.youtube_video_id;

              return (
                <View
                  key={video.youtube_video_id}
                  style={styles.inlineMediaCard}
                >
                  {isActive ? (
                    <View style={styles.inlinePlayerWrap}>
                      <YoutubePlayer
                        height={220}
                        videoId={video.youtube_video_id}
                        play={true}
                        onChangeState={(state: string) => {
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
                            Colors.light.shadow,
                            Colors.light.overlayStrong,
                          ]}
                          style={styles.inlinePlayerGradient}
                        >
                          <View style={styles.inlinePlayButton}>
                            <Ionicons
                              name="play"
                              size={22}
                              color={Colors.light.secondary}
                            />
                          </View>

                          <View style={styles.inlinePlayerBottom}>
                            <Text
                              style={styles.inlinePlayerCategory}
                              numberOfLines={1}
                            >
                              {video.classification}
                            </Text>

                            <Text
                              style={styles.inlinePlayerTitle}
                              numberOfLines={2}
                            >
                              {video.title}
                            </Text>
                          </View>
                        </LinearGradient>
                      </ImageBackground>
                    </TouchableOpacity>
                  )}

                  <View style={styles.inlineMediaInfo}>
                    <Text style={styles.mediaTitle} numberOfLines={2}>
                      {video.title}
                    </Text>

                    <Text style={styles.mediaMeta} numberOfLines={1}>
                      {video.classification}
                      {formatPublishedDate(video.published_at)
                        ? `  ·  ${formatPublishedDate(video.published_at)}`
                        : ''}
                    </Text>

                    <TouchableOpacity
                      onPress={() => openYouTubeComments(video)}
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={`Voir ou publier des commentaires sur ${video.title} sur YouTube`}
                      style={styles.inlineCommentsButton}
                    >
                      <Ionicons
                        name="logo-youtube"
                        size={18}
                        color={Colors.light.onPrimary}
                      />

                      <Text style={styles.inlineCommentsText}>
                        Voir les commentaires sur YouTube
                      </Text>

                      <Ionicons
                        name="open-outline"
                        size={16}
                        color={Colors.light.onPrimary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}



        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Explorer par thème</Text>
            <Text style={styles.sectionCaption}>
              Choisissez une collection
            </Text>
          </View>

          <View style={styles.headingIcon}>
            <Ionicons name="albums-outline" size={18} color={Colors.light.primary} />
          </View>
        </View>

        {classesLoading ? (
          <View style={styles.inlineLoading}>
            <ActivityIndicator color={Colors.light.primary} />
            <Text style={styles.mutedText}>Chargement des thèmes…</Text>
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
            contentContainerStyle={styles.categoryList}
          >
            {classes.map((item) => {
              const active = item === selectedClass;

              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => setSelectedClass(item)}
                  style={[
                    styles.categoryChip,
                    active && styles.categoryChipActive,
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      active && styles.categoryTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item}
                  </Text>

                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={15}
                      color={Colors.light.onPrimary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.sectionHeadingList}>
          <View>
            <Text style={styles.sectionTitle}>
              {selectedClass || 'La collection'}
            </Text>

            <Text style={styles.sectionCaption}>
              {loading
                ? 'Mise à jour de la collection…'
                : `${videos.length} ${
                    videos.length > 1
                      ? 'vidéos affichées'
                      : 'vidéo affichée'
                  }`}
            </Text>
          </View>

          <View style={styles.headingIcon}>
            <Ionicons
              name="play-circle-outline"
              size={19}
              color={Colors.light.primary}
            />
          </View>
        </View>

        {loading && (
          <View style={styles.loadingPanel}>
            <ActivityIndicator size="large" color={Colors.light.primary} />
            <Text style={styles.mutedText}>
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
                  color={Colors.light.primary}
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

        {videos.map((video) => {
          const isActive =
            playingVideoId === video.youtube_video_id;

          return (
            <View
              key={video.youtube_video_id}
              style={styles.inlineMediaCard}
            >
              {isActive ? (
                <View style={styles.inlinePlayerWrap}>
                  <YoutubePlayer
                    height={220}
                    videoId={video.youtube_video_id}
                    play={true}
                    onChangeState={(state: string) => {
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
                        Colors.light.shadow,
                        Colors.light.overlayStrong,
                      ]}
                      style={styles.inlinePlayerGradient}
                    >
                      <View style={styles.inlinePlayButton}>
                        <Ionicons
                          name="play"
                          size={22}
                          color={Colors.light.secondary}
                        />
                      </View>

                      <View style={styles.inlinePlayerBottom}>
                        <Text
                          style={styles.inlinePlayerCategory}
                          numberOfLines={1}
                        >
                          {video.classification}
                        </Text>

                        <Text
                          style={styles.inlinePlayerTitle}
                          numberOfLines={2}
                        >
                          {video.title}
                        </Text>
                      </View>
                    </LinearGradient>
                  </ImageBackground>
                </TouchableOpacity>
              )}

              <View style={styles.inlineMediaInfo}>
                <Text style={styles.mediaTitle} numberOfLines={2}>
                  {video.title}
                </Text>

                <Text style={styles.mediaMeta} numberOfLines={1}>
                  {video.classification}
                  {formatPublishedDate(video.published_at)
                    ? `  ·  ${formatPublishedDate(video.published_at)}`
                    : ''}
                </Text>

                <TouchableOpacity
                  onPress={() => openYouTubeComments(video)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`Voir ou publier des commentaires sur ${video.title} sur YouTube`}
                  style={styles.inlineCommentsButton}
                >
                  <Ionicons
                    name="logo-youtube"
                    size={18}
                    color={Colors.light.onPrimary}
                  />

                  <Text style={styles.inlineCommentsText}>
                    Voir les commentaires sur YouTube
                  </Text>

                  <Ionicons
                    name="open-outline"
                    size={16}
                    color={Colors.light.onPrimary}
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
              <ActivityIndicator color={Colors.light.onPrimary} />
            ) : (
              <>
                <Text style={styles.loadMoreText}>
                  Charger plus de vidéos
                </Text>
                <Ionicons
                  name="arrow-down"
                  size={16}
                  color={Colors.light.onPrimary}
                />
              </>
            )}
          </TouchableOpacity>
        )}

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
  container: { flex: 1, backgroundColor: Colors.light.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 130 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  eyebrowLine: { width: 22, height: 2, backgroundColor: Colors.light.primary },
  eyebrow: { color: Colors.light.primary, fontSize: 10, letterSpacing: 2, fontWeight: '800', fontFamily: 'Manrope' },
  pageTitle: { color: Colors.light.secondary, fontFamily: 'Newsreader', fontSize: 32, fontWeight: '700', marginTop: 9 },
  intro: { color: Colors.light.textSecondary, fontFamily: 'Manrope', fontSize: 14, lineHeight: 21, marginTop: 7, marginBottom: 18 },
  searchBox: { minHeight: 50, borderRadius: 15, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.outline, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, gap: 10, shadowColor: Colors.light.secondary, shadowOpacity: 0.04, shadowRadius: 9, elevation: 1 },
  searchInput: { flex: 1, color: Colors.light.secondary, fontSize: 14, paddingVertical: 10, fontFamily: 'Manrope' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 25, marginBottom: 12 },
  sectionHeadingList: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 13 },
  sectionTitle: { color: Colors.light.secondary, fontSize: 18, fontWeight: '700', fontFamily: 'Newsreader' },
  sectionCaption: { color: Colors.light.textSecondary, fontSize: 12, marginTop: 3 },
  headingIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: Colors.light.surface, alignItems: 'center', justifyContent: 'center' },
  categoryList: { gap: 8, paddingBottom: 3 },
  categoryChip: { minHeight: 38, maxWidth: 240, paddingHorizontal: 14, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.outline },
  categoryChipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  categoryText: { color: Colors.light.textSecondary, fontSize: 12, fontWeight: '600' },
  categoryTextActive: { color: Colors.light.onPrimary },
  inlineLoading: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10 },
  mutedText: { color: Colors.light.textSecondary, fontSize: 13 },
  featuredCard: { height: 250, marginTop: 23, borderRadius: 20, overflow: 'hidden', backgroundColor: Colors.light.secondary, shadowColor: Colors.light.secondary, shadowOpacity: 0.14, shadowRadius: 12, elevation: 4 },
  featuredImage: { flex: 1 },
  featuredImageRadius: { borderRadius: 20 },
  featuredGradient: { flex: 1, padding: 18, justifyContent: 'space-between' },
  featuredBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.light.overlayStrong },
  featuredBadgeText: { color: Colors.light.onPrimary, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  featuredBottom: { gap: 7 },
  featuredCategory: { color: Colors.light.onPrimary, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  featuredTitle: { color: Colors.light.onPrimary, fontSize: 21, lineHeight: 27, fontWeight: '700' },
  featuredAction: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 3 },
  playButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.light.primary, alignItems: 'center', justifyContent: 'center' },
  watchText: { color: Colors.light.onPrimary, fontSize: 12, fontWeight: '700', flex: 1 },
  loadingPanel: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notice: { padding: 15, backgroundColor: Colors.light.warningSurface, borderColor: Colors.light.outline, borderWidth: 1, borderRadius: 14, gap: 8, marginTop: 10 },
  noticeText: { color: Colors.light.warning, fontSize: 13, lineHeight: 19 },
  retryText: { color: Colors.light.secondary, fontWeight: '800', fontSize: 13 },
  emptyState: { alignItems: 'center', backgroundColor: Colors.light.surface, borderRadius: 18, padding: 24, borderWidth: 1, borderColor: Colors.light.outline },
  emptyIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: Colors.light.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  emptyTitle: { color: Colors.light.secondary, fontWeight: '700', fontSize: 15 },
  emptyText: { color: Colors.light.textSecondary, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 5 },
  mediaCard: { minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.light.surface, borderWidth: 1, borderColor: Colors.light.outline, borderRadius: 16, padding: 10, marginBottom: 9 },
  thumbnailWrap: { width: 90, height: 64, borderRadius: 11, overflow: 'hidden', backgroundColor: Colors.light.surfaceVariant, alignItems: 'center', justifyContent: 'center' },
  thumbnail: { width: '100%', height: '100%' },
  thumbnailPlay: { position: 'absolute', width: 27, height: 27, borderRadius: 14, backgroundColor: Colors.light.overlayStrong, alignItems: 'center', justifyContent: 'center' },
  mediaInfo: { flex: 1 },
  mediaTitle: { color: Colors.light.secondary, fontWeight: '700', fontSize: 13, lineHeight: 18 },
  mediaMeta: { color: Colors.light.textSecondary, fontSize: 10, marginTop: 5 },
  loadMoreButton: { minHeight: 48, marginTop: 7, borderRadius: 14, backgroundColor: Colors.light.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 9 },
  loadMoreText: { color: Colors.light.onPrimary, fontSize: 13, fontWeight: '700' },
  endNote: { color: Colors.light.textSecondary, fontSize: 11, textAlign: 'center', marginTop: 14 },
  bottomPadding: { height: 20 },
  inlineMediaCard: {
  marginHorizontal: 16,
  marginBottom: 18,
  backgroundColor: Colors.light.surface,
  borderRadius: 16,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: Colors.light.outline,
  overflow: 'hidden',

  // Card shadow
  shadowColor: Colors.light.secondary,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 10,
  elevation: 3,
},

inlinePlayerWrap: {
  width: '100%',
  overflow: 'hidden',
},

inlinePlayerImage: {
  width: '100%',
  height: 220,
  justifyContent: 'flex-end',
},

inlinePlayerImageRadius: {
  borderTopLeftRadius: 15,
  borderTopRightRadius: 15,
},

inlinePlayerGradient: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  padding: 16,
},

inlinePlayButton: {
  alignSelf: 'center',
  alignItems: 'center',
  justifyContent: 'center',
  width: 54,
  height: 54,
  borderRadius: 27,
  backgroundColor: Colors.light.primary,
  borderWidth: 2,
  borderColor: Colors.light.overlayLight,
},

inlinePlayerBottom: {
  position: 'absolute',
  bottom: 16,
  left: 16,
  right: 16,
},

inlinePlayerCategory: {
  color: Colors.light.onPrimary,
  fontSize: 11,
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: 1,
  marginBottom: 6,
},

inlinePlayerTitle: {
  color: Colors.light.onPrimary,
  fontSize: 18,
  fontWeight: '700',
  lineHeight: 25,
  textShadowColor: Colors.light.shadow,
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 4,
},

inlineMediaInfo: {
  padding: 14,
  backgroundColor: Colors.light.surface,
},

inlineCommentsButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: Colors.light.error,
  paddingVertical: 12,
  paddingHorizontal: 12,
  borderRadius: 10,
  marginTop: 12,
},

inlineCommentsText: {
  color: Colors.light.onPrimary,
  fontWeight: '600',
  fontSize: 13,
  marginHorizontal: 8,
  flexShrink: 1,
},
// new videos***********

newVideosSection: {
  marginBottom: 28,
},

newVideosHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 16,
  gap: 10,
},

newVideosTitle: {
  fontSize: 18,
  fontWeight: '700',
  color: Colors.light.secondary,
},

newVideosCount: {
  fontSize: 12,
  fontWeight: '700',
  color: Colors.light.onPrimary,
  backgroundColor: Colors.light.error,
  paddingHorizontal: 8,
  paddingVertical: 3,
  borderRadius: 12,
},

});
