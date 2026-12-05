import { Colors } from '@/constants/theme';
import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, ImageBackground, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';

type SelectedVerse = { text: string; reference: string };

const backgrounds = [
  require('../../assets/bible.jpg'),
  require('../../assets/pimage.jpg'),
  require('../../assets/Timage.jpg'),
];

export default function ShareVerseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    verseText?: string;
    reference?: string;
    selectedVerses?: string;
  }>();
  const [background, setBackground] = useState<number | null>(0);
  const [customBackground, setCustomBackground] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [backgroundImageLoaded, setBackgroundImageLoaded] = useState(false);
  const shareInProgress = useRef(false);
  const cardRef = useRef<View>(null);

  const selectedVerses = useMemo<SelectedVerse[]>(() => {
    if (params.selectedVerses) {
      try {
        const parsedVerses = JSON.parse(params.selectedVerses);
        if (Array.isArray(parsedVerses) && parsedVerses.length > 0) return parsedVerses;
      } catch {
        // Keep the single-verse fallback for older links.
      }
    }
    return [{
      text: params.verseText || 'For I know the plans I have for you, declares the LORD, plans to prosper you and not to harm you, plans to give you hope and a future.',
      reference: params.reference || 'Jeremiah 29:11',
    }];
  }, [params.reference, params.selectedVerses, params.verseText]);

  const fullText = selectedVerses.map((verse) => `“${verse.text}” — ${verse.reference}`).join('\n\n');

  const selectImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Accès requis', 'Autorisez l’accès à vos photos pour ajouter une image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.9,
    });
    if (!result.canceled) {
      setBackgroundImageLoaded(false);
      setCustomBackground(result.assets[0].uri);
      setBackground(null);
    }
  };

  const copyText = async () => {
    try {
      const Clipboard = await import('expo-clipboard');
      await Clipboard.setStringAsync(fullText);
      Alert.alert('Texte copié', 'Les versets sélectionnés sont dans le presse-papiers.');
    } catch {
      Alert.alert(
        'Copie indisponible',
        'Reconstruisez l’application native pour activer la copie. Vous pouvez partager le texte directement.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Partager', onPress: shareText },
        ],
      );
    }
  };

  const shareText = async () => {
    await Share.share({ message: fullText });
  };

  const shareImage = async () => {
    if (shareInProgress.current || !cardRef.current) return;

    shareInProgress.current = true;
    setIsSharing(true);
    try {
      // These modules are loaded only when sharing an image. This keeps an
      // older development build from crashing before it has been rebuilt.
      const Sharing = await import('expo-sharing');
      const { captureRef } = await import('react-native-view-shot');
      if (!await Sharing.isAvailableAsync()) {
        Alert.alert('Partage indisponible', 'Le partage d’images n’est pas disponible sur cet appareil.');
        return;
      }

      // Wait for the selected local/gallery image and the centered layout to
      // finish rendering before capturing the card.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      const imageUri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(imageUri, {
        mimeType: 'image/png',
        dialogTitle: 'Partager le verset sous forme d’image',
      });
    } catch (error) {
      console.error('Unable to share verse image:', error);
      Alert.alert(
        'Mise à jour requise',
        'Reconstruisez l’application native pour activer le partage d’images.',
      );
    } finally {
      shareInProgress.current = false;
      setIsSharing(false);
    }
  };

  const selectedBackground = background === null && customBackground
    ? { uri: customBackground }
    : backgrounds[background ?? 0];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerAction}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/screens/(tabs)/Home')}
        >
          <Ionicons name="close" size={22} color={Colors.light.secondary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerEyebrow}>PARTAGE</Text>
          <Text style={styles.headerTitle}>Écritures Sacrées</Text>
        </View>
        <TouchableOpacity style={styles.headerAction} onPress={shareText}>
          <Ionicons name="share-outline" size={21} color={Colors.light.secondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>APERÇU DE L&apos;IMAGE</Text>
        <View ref={cardRef} collapsable={false}>
        <ImageBackground
          source={selectedBackground}
          style={styles.verseCard}
          imageStyle={styles.verseImage}
          onLoad={() => setBackgroundImageLoaded(true)}
          onLoadStart={() => setBackgroundImageLoaded(false)}
          onError={(error) => {
            setBackgroundImageLoaded(false);
            console.warn('Unable to load selected sharing background:', error.nativeEvent.error);
          }}
        >
          <LinearGradient colors={[Colors.light.shadow, Colors.light.overlayStrong]} style={styles.overlay}>
            <Text style={styles.verse}>
              {selectedVerses.map((verse) => `“${verse.text}”`).join('\n\n')}
            </Text>
            <Text style={styles.reference}>{selectedVerses.map((verse) => verse.reference).join('  •  ').toUpperCase()}</Text>
          </LinearGradient>
        </ImageBackground>
        </View>

        <View style={styles.selectedSummary}>
          <View>
            <Text style={styles.summaryLabel}>VERSETS SÉLECTIONNÉS</Text>
            <Text style={styles.summaryText}>{selectedVerses.map((verse) => verse.reference).join(', ')}</Text>
          </View>
          <View style={styles.countBadge}><Text style={styles.countText}>{selectedVerses.length}</Text></View>
        </View>

        <View style={styles.controls}>
          <View style={styles.controlHeader}>
            <Text style={styles.controlLabel}>IMAGE DE FOND</Text>
            <TouchableOpacity onPress={selectImage} style={styles.addImageLabel}>
              <Ionicons name="images-outline" size={15} color={Colors.light.primary} />
              <Text style={styles.addImageText}>Ouvrir la galerie</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.backgrounds}>
            {backgrounds.map((source, index) => (
              <TouchableOpacity key={index} onPress={() => { setBackgroundImageLoaded(false); setBackground(index); }} style={[styles.backgroundChoice, background === index && styles.selected]}>
                <Image source={source} style={styles.backgroundImage} resizeMode="cover" />
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.addChoice, customBackground && background === null && styles.selected]} onPress={selectImage} accessibilityLabel="Ajouter votre propre image">
              {customBackground ? <Image source={{ uri: customBackground }} style={styles.backgroundImage} resizeMode="cover" /> : <Ionicons name="add" size={23} color={Colors.light.textSecondary} />}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.secondaryAction} onPress={copyText}>
            <Ionicons name="copy-outline" size={17} color={Colors.light.secondary} />
            <Text style={styles.secondaryActionText}>Copier le texte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryAction} onPress={shareText}>
            <Ionicons name="share-social-outline" size={17} color={Colors.light.secondary} />
            <Text style={styles.secondaryActionText}>Partager le texte</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.shareButton, (isSharing || !backgroundImageLoaded) && styles.disabledShareButton]}
          onPress={shareImage}
          disabled={isSharing || !backgroundImageLoaded}
        >
          {isSharing || !backgroundImageLoaded
            ? <ActivityIndicator size="small" color={Colors.light.onPrimary} />
            : <Ionicons name="image-outline" size={17} color={Colors.light.onPrimary} />}
          <Text style={styles.shareText}>
            {isSharing ? 'Partage en cours...' : !backgroundImageLoaded ? 'Chargement de l’image...' : 'Partager sous forme d’image'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  header: { height: 100, backgroundColor: Colors.light.background, paddingHorizontal: 14, paddingTop: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerAction: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerEyebrow: { color: Colors.light.textSecondary, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' },
  headerTitle: { color: Colors.light.secondary, fontFamily: 'Newsreader', fontStyle: 'normal', fontSize: 24, fontWeight: '700' },
  content: { paddingHorizontal: 14, paddingTop: 14, paddingBottom: 32 },
  sectionLabel: { color: Colors.light.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 8 },
  verseCard: { height: 300, borderRadius: 22, overflow: 'hidden' },
  verseImage: { borderRadius: 22 },
  overlay: { flex: 1, paddingHorizontal: 22, paddingBottom: 20, justifyContent: 'flex-end' },
  verse: { color: Colors.light.onPrimary, fontFamily: 'Newsreader', fontSize: 20, lineHeight: 26, textAlign: 'center', alignSelf: 'stretch' },
  reference: { color: Colors.light.onPrimary, fontSize: 9, letterSpacing: 1, fontWeight: '800', textAlign: 'center', marginTop: 18 },
  selectedSummary: { marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: Colors.light.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryLabel: { color: Colors.light.primary, fontSize: 9, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  summaryText: { color: Colors.light.secondary, fontSize: 13, fontWeight: '600' },
  countBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.light.primary, alignItems: 'center', justifyContent: 'center' },
  countText: { color: Colors.light.onPrimary, fontSize: 12, fontWeight: '800' },
  controls: { marginTop: 12, borderRadius: 12, backgroundColor: Colors.light.surface, padding: 14, shadowColor: Colors.light.secondary, shadowOpacity: .10, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  controlHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  controlLabel: { color: Colors.light.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: .6, marginBottom: 9 },
  addImageLabel: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 9 },
  addImageText: { color: Colors.light.primary, fontSize: 11, fontWeight: '700' },
  backgrounds: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backgroundChoice: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', backgroundColor: Colors.light.surface },
  selected: { borderWidth: 2, borderColor: Colors.light.primary },
  backgroundImage: { width: '100%', height: '100%', borderRadius: 24 },
  addChoice: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: Colors.light.outline, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  secondaryAction: { flex: 1, minHeight: 44, borderRadius: 11, backgroundColor: Colors.light.surface, alignItems: 'center', justifyContent: 'center', gap: 5, flexDirection: 'row' },
  secondaryActionText: { color: Colors.light.secondary, fontSize: 11, fontWeight: '700' },
  shareButton: { alignSelf: 'stretch', marginTop: 10, height: 48, borderRadius: 12, backgroundColor: Colors.light.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, elevation: 3 },
  disabledShareButton: { opacity: 0.7 },
  shareText: { color: Colors.light.onPrimary, fontSize: 12, fontWeight: '700' },
});
