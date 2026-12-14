import  {useState} from 'react';
import {
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet,
  ImageBackground,
  SafeAreaView
} from 'react-native';

import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from '../../components/CustomInput';
import { handleForgotPassword } from '../../api/services/userDataUpdateServices';
import CustomHeader from '../../components/CustomHeader';
import { common, colors, fonts, typography } from '../../theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [emailSent, setEmailSent] = useState(''); // State pour le chargement, si nécessaire
  
  // Initialize state as an object
  const [userEmail, setUserEmail] = useState({
    email: '',
  });

  

  
  
  const onForgotPasswordPressed=async()=>{
    console.log('Email envoyé :', userEmail.email); // Debug: Affiche l'email dans la console
    const result = await handleForgotPassword(userEmail.email);

    if (result?.success) {
      setEmailSent(result.data); // Affiche le message de succès
      setUserEmail({ email: '' }); // Réinitialise le champ email
    }
    
  }


  return (
    <View style={common.container}>  
        <SafeAreaView style={styles.content}>
          
          {/* Header avec bouton retour */}
          <TouchableOpacity onPress={() => router.push('/screens/Login')} style={{ alignSelf: 'flex-start', marginTop: 20 }}>
            <Ionicons name="arrow-back" size={24} color="#0a2d55" />
          </TouchableOpacity>

          <View style={styles.logo}>
            <Text style={styles.title}>CROIRE & OBÉIR</Text>
            <View style={styles.line} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            
               <Text style={[typography.heading,{marginBottom: 30}]}>Changement de mot de passe</Text>
               <CustomInput icon="mail" placeholder="Adresse e-mail" 
                value={userEmail.email}
                onChangeText={(text) =>{ 
                  setUserEmail({...userEmail, email: text})
                  setEmailSent('')
                }}
                />
               { emailSent ? <Text style={{ marginTop: 20, color:'#AA8418' }}>{emailSent}</Text> : null}
            <TouchableOpacity style={styles.button} onPress={onForgotPasswordPressed}>
              <LinearGradient colors={['#0a2d55', '#103b92']} style={styles.gradient}>
                <Text style={styles.btnText}>ENVOYER EMAIL</Text>
              </LinearGradient>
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
  button: { height: 52, borderRadius: 18, overflow: 'hidden', marginTop: 30 },
  gradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontFamily: fonts.sansSemiBold, letterSpacing: 1 },
  link: { marginTop: 25, textAlign: 'center', color: '#666' },
  bold: { color: '#1565c0', fontWeight: 'bold' },
});
