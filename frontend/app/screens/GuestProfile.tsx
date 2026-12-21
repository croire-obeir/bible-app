
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fonts, common, colors, typography } from '../../theme';
import CustomHeader from '@/components/CustomHeader';
// import { useTabBarScroll } from '../../components/tab-bar-visibility';



const NAVY = '#0a2d55';


export default function GuestProfileScreen() {
  const router = useRouter();
  // const handleTabBarScroll = useTabBarScroll();

  return (
    <View style={common.container}>


      {/* Header */}
      <CustomHeader
        left={{ icon: 'arrow-back', onPress: () => router.back() }}
        actions={[
          { icon: 'person', label: 'Profil', },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false} 
      >

        {/* Guest Avatar */}
        <View style={styles.avatarContainer}>

          <Text style={typography.heading}>
            Bienvenue !
          </Text>

          <Text style={typography.textMedium}>
            Vous utilisez Croire & Obéir en tant qu'invité.
          </Text>
        </View>

        {/* Legal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            INFORMATIONS LÉGALES
          </Text>

          <TouchableOpacity
            style={styles.legalItem}
            onPress={() => router.push('/screens/Privacy')}
            activeOpacity={0.7}
          >
            <View style={styles.legalIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color={colors.navyDark}
              />
            </View>

            <Text style={styles.legalText}>
              Politique de confidentialité
            </Text>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#888"
            />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.legalItem}
            onPress={() => router.push('/screens/Terms')}
            activeOpacity={0.7}
          >
            <View style={styles.legalIcon}>
              <Ionicons
                name="document-text-outline"
                size={22}
                color={colors.navyDark}
              />
            </View>

            <Text style={styles.legalText}>
              Conditions d'utilisation
            </Text>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#888"
            />
          </TouchableOpacity>
        </View>

        {/* Account Creation Section */}
        <View style={styles.accountCard}>
          <View style={styles.accountIconContainer}>
            <Ionicons
              name="person-add-outline"
              size={30}
              color={colors.marone}
            />
          </View>

          <Text style={styles.accountTitle}>
            Créez votre compte
          </Text>

          <Text style={styles.accountDescription}>
            Rejoignez la communauté Croire & Obéir !
            Créez votre compte pour profiter des
            fonctionnalités réservées aux membres
            et retrouver vos informations personnelles.
          </Text>

          {/* Create Account */}
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => router.push('/screens/Register')}
            activeOpacity={0.85}
          >
            <Text style={styles.createButtonText}>
              CRÉER UN COMPTE
            </Text>

            <Ionicons
              name="arrow-forward"
              size={19}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          {/* Login */}
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push('/screens/Login')}
            activeOpacity={0.85}
          >
            <Text style={styles.loginButtonText}>
              SE CONNECTER
            </Text>
          </TouchableOpacity>
        </View>

        

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  content: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 100
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },


  headerLine: {
    width: 55,
    height: 3,
    backgroundColor: colors.marone,
    marginTop: 10,
    borderRadius: 5,
  },

  avatarContainer: {
    alignItems: 'center',
    marginBottom: 35,
  },

  

  section: {
    marginBottom: 30,
    paddingHorizontal: 14,
  },

  sectionTitle: {
    fontSize: 13,
    color: colors.marone,
    letterSpacing: 1,
    marginBottom: 12,
    fontFamily: fonts.sansSemiBold,
  },

  legalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },

  legalIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F0F3F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  legalText: {
    flex: 1,
    fontSize: 14,
    color: colors.navyDark,
    fontFamily: fonts.serifBold,
  },

  separator: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginLeft: 53,
  },

  accountCard: {
    backgroundColor: '#F8F8FA',
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },

  accountIconContainer: {
    width: 58,
    height: 58,
    borderRadius: 30,
    backgroundColor: '#F5E9ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  accountTitle: {
    fontSize: 18,
    fontFamily: fonts.sansSemiBold,
    color: colors.navyDark,
    marginBottom: 12,
  },

  accountDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 23,
    fontFamily: fonts.serif,
  },

  createButton: {
    width: '100%',
    minHeight: 52,
    backgroundColor: colors.navyDark,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 12,
  },

  createButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: fonts.sansSemiBold,
    letterSpacing: 0.5,
  },

  loginButton: {
    width: '100%',
    minHeight: 50,
    borderWidth: 1.5,
    borderColor: colors.marone,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loginButtonText: {
    color: colors.marone,
    fontSize: 14,
    fontFamily: fonts.sansSemiBold,
    letterSpacing: 0.5,
  },

  
});
