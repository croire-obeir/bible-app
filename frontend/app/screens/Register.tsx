import  {useState} from 'react';
import {
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  StyleSheet,

} from 'react-native';

import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from '../../components/CustomInput';

import { handleUserRegistration } from '@/api/services/authServices';

import { common, colors, fonts, typography } from '../../theme';

export default function RegisterScreen() {
  const router = useRouter();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  
  // Initialize state as an object
  const [userData, setUserData] = useState({
    userName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [passwordsMatch, setPasswordsMatch]=useState(true);

  // Helper function to update specific fields
  const handleInputChange = (name: string, value: string) => {
    if (name==="confirmPassword" && value!==userData.password)setPasswordsMatch(false);
    if (name==="confirmPassword" && value===userData.password)setPasswordsMatch(true);
    setUserData({
      ...userData,
      [name]: value,
    });
  }
 

  const onRegisterPressed=async()=>{
    const result = await handleUserRegistration(userData);

    if (result?.success) {
      router.push('/screens/Login');
    }
  }


  return (
    <View style={styles.container}>
        
        <SafeAreaView style={styles.content}>

        {/* Header avec bouton retour */}
        <TouchableOpacity onPress={() => router.back()} style={{ alignSelf: 'flex-start', marginTop: 20 }}>
          <Ionicons name="arrow-back" size={24} color="#0a2d55" />
        </TouchableOpacity>

        <View style={styles.logo}>
          <Text style={styles.title}>CROIRE & OBÉIR</Text>
          <View style={styles.line} />
        </View>


        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30 }}
        >
          <Text style={[typography.heading, { marginBottom: 8 }]}>
            Création de Compte
          </Text>

          <Text style={styles.subtitle}>
            Rejoignez Croire & Obéir et grandissez dans la foi.
          </Text>

          <CustomInput
            icon="person"
            placeholder="Nom complet"
            value={userData.userName}
            onChangeText={(text) => handleInputChange('userName', text)}
          />

          <CustomInput
            icon="mail"
            placeholder="Adresse e-mail"
            value={userData.email}
            onChangeText={(text) => handleInputChange('email', text)}
          />

          <CustomInput
            icon="lock-closed"
            placeholder="Mot de passe"
            isPassword
            value={userData.password}
            onChangeText={(text) => handleInputChange('password', text)}
          />

          {!passwordsMatch && (
            <Text style={styles.passwordError}>
              Les mots de passe ne correspondent pas
            </Text>
          )}

          <CustomInput
            icon="checkmark-circle"
            placeholder="Confirmer le mot de passe"
            isPassword
            value={userData.confirmPassword}
            onChangeText={(text) =>
              handleInputChange('confirmPassword', text)
            }
          />

          {/* Legal section */}
          <View style={styles.legalContainer}>

            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={acceptedTerms ? 'checkbox' : 'square-outline'}
                size={22}
                color={acceptedTerms ? '#800020' : '#777777'}
              />

              <Text style={styles.legalText}>
                J'accepte les{' '}
                <Text
                  style={styles.legalLink}
                  onPress={() => router.push('/screens/Terms')}
                >
                  Conditions d'utilisation
                </Text>.
              </Text>
            </TouchableOpacity>

            <Text style={styles.privacyNotice}>
              En créant votre compte, vous reconnaissez avoir pris
              connaissance de notre{' '}
              <Text
                style={styles.legalLink}
                onPress={() => router.push('/screens/Privacy')}
              >
                Politique de confidentialité
              </Text>.
            </Text>

          </View>

          {/* Create account */}
          <TouchableOpacity
            style={[
              styles.button,
              !acceptedTerms && { opacity: 0.6 }
            ]}
            onPress={onRegisterPressed}
            disabled={!acceptedTerms}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#0a2d55', '#103b92']}
              style={styles.gradient}
            >
              <Text style={styles.btnText}>
                CRÉER MON COMPTE
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.link}>
              Déjà un compte ?{' '}
              <Text style={styles.bold}>Se connecter</Text>
            </Text>
          </TouchableOpacity>

          <View style={{ height: 20 }} />
        </ScrollView>

        </SafeAreaView>
    </View>
  );
}

// ... (garder les mêmes styles)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 26, backgroundColor: '#fff' },
  logo: { marginTop: 55, alignItems: 'center', marginBottom: 35 },
  title: { fontFamily: fonts.serifBold, fontStyle: 'normal', fontSize: 24, fontWeight: 'bold', letterSpacing: 1, color: '#0a2d55' },
  line: { width: 40, height: 3, backgroundColor: colors.marone, marginTop: 5 },
  button: { height: 52, borderRadius: 18, overflow: 'hidden', marginTop: 30,  },
  gradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontFamily: fonts.sansSemiBold, letterSpacing: 1 },
  link: { marginTop: 25, textAlign: 'center', color: '#666', fontFamily: fonts.serif, fontSize: 14 },
  bold: { color: '#1565c0', fontWeight: 'bold', fontFamily: fonts.serifBold, fontSize: 14 },

subtitle: {
  fontSize: 14,
  color: '#777777',
  marginBottom: 28,
  fontFamily: fonts.serif,
},

passwordError: {
  color: '#B22222',
  marginTop: 5,
  marginBottom: 10,
  fontSize: 13,
  fontFamily: fonts.serif,
},

legalContainer: {
  marginTop: 20,
  marginBottom: 24,
  padding: 14,
  backgroundColor: 'rgba(128, 0, 32, 0.04)',
  borderRadius: 10,
  borderWidth: 1,
  borderColor: 'rgba(128, 0, 32, 0.18)',
},

termsRow: {
  flexDirection: 'row',
  alignItems: 'flex-start',
},

legalText: {
  flex: 1,
  marginLeft: 10,
  color: '#555555',
  fontSize: 13,
  lineHeight: 21,
  fontFamily: fonts.serif,
},

privacyNotice: {
  marginTop: 12,
  marginLeft: 32,
  color: '#777777',
  fontSize: 12,
  lineHeight: 19,
  fontFamily: fonts.serif,
},

legalLink: {
  color: '#800020',
  fontWeight: '700',
  textDecorationLine: 'underline',
},

});
