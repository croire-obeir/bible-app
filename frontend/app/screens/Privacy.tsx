
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '../../theme';


const PRIVACY_POLICY_URL = 'https://privacy.croireobeir.org/';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      {/* Header */}
      {/* <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        

        <View style={styles.headerSpacer} />
      </View> */}
      <View style={styles.headerSpacer} />
      {/* WebView */}
      <View style={styles.webViewContainer}>
        {!error ? (
          <WebView
            source={{ uri: PRIVACY_POLICY_URL }}
            style={styles.webView}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(true);
            }}
            onHttpError={(event) => {
              if (event.nativeEvent.statusCode >= 400) {
                setLoading(false);
                setError(true);
              }
            }}
            startInLoadingState={false}
            javaScriptEnabled
            domStorageEnabled
            allowsBackForwardNavigationGestures
          />
        ) : (
          <View style={styles.errorContainer}>
            <Ionicons
              name="cloud-offline-outline"
              size={48}
              color="#D4AF37"
            />

            <Text style={styles.errorTitle}>
              Impossible de charger la page
            </Text>

            <Text style={styles.errorMessage}>
              Vérifiez votre connexion Internet et réessayez.
            </Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => {
                setError(false);
                setLoading(true);
              }}
            >
              <Text style={styles.retryButtonText}>
                Réessayer
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Loading Indicator */}
        {loading && !error && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#D4AF37" />
            <Text style={styles.loadingText}>
              Chargement...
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
    backgroundColor: '#101810',
  },

  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#101810',
    borderBottomWidth: 1,
    borderBottomColor: '#2A352A',
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: fonts.sansSemiBold,
  },

  headerSpacer: {
    height: 30,
    backgroundColor: '#000',
  },

  webViewContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  webView: {
    flex: 1,
  },

  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 12,
    color: '#555555',
    fontSize: 13,
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#101810',
  },

  errorTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 18,
  },

  errorMessage: {
    color: '#BBBBBB',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },

  retryButton: {
    marginTop: 24,
    backgroundColor: '#D4AF37',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },

  retryButtonText: {
    color: '#101810',
    fontWeight: '600',
  },
});
