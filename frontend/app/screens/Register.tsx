import  {useState} from 'react';
import {
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  StyleSheet,
  Platform,
  ImageBackground
} from 'react-native';

import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from '../../components/CustomInput';

import { handleUserRegistration } from '@/api/services/authServices';

import { common, colors, fonts, typography } from '../../theme';

export default function RegisterScreen() {
  const router = useRouter();
  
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

          <ScrollView showsVerticalScrollIndicator={false}>
             <Text style={[typography.heading,{marginBottom: 30}]}>Création de Compte</Text>
              <CustomInput 
              icon="person" 
              placeholder="Nom complet" 
              value={userData.userName}
              onChangeText={(text) => handleInputChange('userName', text)}
              />
              <CustomInput icon="mail" placeholder="Adresse e-mail" 
              value={userData.email}
              onChangeText={(text) => handleInputChange('email', text)}
              />
              <CustomInput icon="lock-closed" placeholder="Mot de passe" isPassword 
              value={userData.password}
              onChangeText={(text) => handleInputChange('password', text)}
              />
              {!passwordsMatch &&  (
                <Text style={{ color: 'red', marginTop: 5, marginBottom: 10, fontSize: 13 ,fontFamily: fonts.serif}}>
                  Les mots de passe ne correspondent pas
                </Text>
              )}
              <CustomInput icon="checkmark-circle" placeholder="Confirmer le mot de passe" isPassword 
              value={userData.confirmPassword}
              onChangeText={(text) => handleInputChange('confirmPassword', text)}/>

            <TouchableOpacity style={styles.button} onPress={onRegisterPressed}>
              <LinearGradient colors={['#0a2d55', '#103b92']} style={styles.gradient}>
                <Text style={styles.btnText}>CRÉER MON COMPTE</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.link}>
                Déjà un compte ? <Text style={styles.bold}>Se connecter</Text>
              </Text>
            </TouchableOpacity>
            
            {/* Ajout d'un petit espace en bas pour le scroll */}
            <View style={{ height: 20 }} /> 

          </ScrollView>
        </SafeAreaView>
    </View>
  );
}

// ... (garder les mêmes styles)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  bg: { flex: 1 },
  content: { flex: 1, padding: 26, backgroundColor: '#fff' },
  logo: { marginTop: 55, alignItems: 'center', marginBottom: 35 },
  title: { fontFamily: fonts.serifBold, fontStyle: 'normal', fontSize: 24, fontWeight: 'bold', letterSpacing: 1, color: '#0a2d55' },
  line: { width: 40, height: 3, backgroundColor: colors.marone, marginTop: 5 },
  brand: { textAlign: 'center', marginVertical: 20, fontFamily: 'serif', fontStyle: 'normal', color: '#0a2d55', fontWeight: 'bold', letterSpacing: 1 },
  heading: { fontFamily: 'serif', color: '#0a2d55', fontSize: 26, fontWeight: '800', marginBottom: 30 },
  button: { height: 52, borderRadius: 18, overflow: 'hidden', marginTop: 30,  },
  gradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontFamily: fonts.sansSemiBold, letterSpacing: 1 },
  link: { marginTop: 25, textAlign: 'center', color: '#666', fontFamily: fonts.serif, fontSize: 14 },
  bold: { color: '#1565c0', fontWeight: 'bold', fontFamily: fonts.serifBold, fontSize: 14 },
});
