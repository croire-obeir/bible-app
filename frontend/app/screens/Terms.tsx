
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

const TERMS_URL = 'https://terms.croireobeir.org/';

export default function TermsScreen() {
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
      <View style={styles.headerSpacer}>
        
      </View>

      {/* WebView */}
      <View style={styles.webViewContainer}>
        {!error ? (
          <WebView
            source={{ uri: TERMS_URL }}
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
          />
        ) : (
          <View style={styles.errorContainer}>
            <Ionicons
              name="cloud-offline-outline"
              size={48}
              color="#800020"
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
            <ActivityIndicator
              size="large"
              color="#0a2d55"
            />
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
    backgroundColor: '#FFFFFF',
  },

  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

 

  headerSpacer: {
    height: 30,
    backgroundColor: '#000000',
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
    backgroundColor: '#FFFFFF',
  },

  errorTitle: {
    color: '#0a2d55',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 18,
  },

  errorMessage: {
    color: '#666666',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },

  retryButton: {
    marginTop: 24,
    backgroundColor: '#0a2d55',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
