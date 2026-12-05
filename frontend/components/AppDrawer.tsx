import { Colors } from '@/constants/theme';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type DrawerProps = { 
  visible: boolean; 
  onClose: () => void; 
  selectedVersion?: string; 
  setSelectedVersion?: (version: string) => void;
};

// const items = [
//   ['book-outline', 'Versions de la Bible'],
//   ['link-outline', 'Références Croisées'],
//   ['chatbox-ellipses-outline', 'Commentaires'],
//   ['create-outline', 'Journal Spirituel'],
//   ['settings-outline', 'Paramètres'],
// ] as const;

// export default function AppDrawer({ visible, onClose }: DrawerProps) {
//   return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
//     <View style={styles.overlay}>
//       <View style={styles.drawer}>
//         <Text style={styles.brand}>Croire & Obéir
//           </Text>
//             <Text style={styles.subtitle}>
//               THE SACRED LIBRAR
//             </Text>
//             <View style={styles.menu}>
//               {items.map(([icon, label], index) => <TouchableOpacity key={label} style={[styles.item, index === 0 && styles.activeItem]}>
//                 <Ionicons name={icon} size={18} color={index === 0 ? Colors.light.surface : Colors.light.textSecondary} />
//                 <Text style={[styles.itemText, index === 0 && styles.activeText]}>
//                   {label}
//                 </Text>{index === 0 && <View style={styles.dot} />}</TouchableOpacity>)}</View><View style={styles.userRow}><View style={styles.avatar}><Text style={styles.avatarText}>E</Text></View><View><Text style={styles.userName}>Emmanuel</Text><Text style={styles.plan}>Plan de lecture: Jour 14</Text></View></View></View><Pressable style={styles.backdrop} onPress={onClose} /></View></Modal>;
// }

// const styles = StyleSheet.create({
//   overlay: { flex: 1, flexDirection: 'row' }, backdrop: { flex: 1, backgroundColor: Colors.light.overlay },
//   drawer: { width: '80%', backgroundColor: Colors.light.secondary, paddingTop: 14, paddingHorizontal: 16, paddingBottom: 36, borderTopRightRadius: 18, borderBottomRightRadius: 18, overflow: 'hidden' },
//   brand: { color: Colors.light.textSecondary, fontSize: 25, lineHeight: 28, fontFamily: 'serif', marginTop: 35, fontStyle: 'italic', fontWeight: '700' }, subtitle: { color: Colors.light.textSecondary, fontSize: 10, letterSpacing: .8, marginTop: 40 }, menu: { marginTop: 50, gap: 10 },
//   item: { height: 45, paddingHorizontal: 12, borderRadius: 9, flexDirection: 'row', alignItems: 'center', gap: 15 }, activeItem: { backgroundColor: Colors.light.secondary }, itemText: { color: Colors.light.textSecondary, fontSize: 15, flexShrink: 1 }, activeText: { color: Colors.light.onPrimary, fontWeight: '700' }, dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.light.surfaceVariant, marginLeft: 'auto' },
//   userRow: { marginTop: 410, borderTopWidth: 1, borderTopColor: Colors.light.overlay, paddingTop: 18, flexDirection: 'row', alignItems: 'center', gap: 11 }, avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.light.secondary, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: Colors.light.textSecondary, fontWeight: '800' }, userName: { color: Colors.light.onPrimary, fontSize: 15, fontWeight: '700' }, plan: { color: Colors.light.textSecondary, fontSize: 15, marginTop: 2 },
// });

export default function AppDrawer({
  visible,
  onClose,
  selectedVersion = 'LSG',
  setSelectedVersion = () => undefined,
}: DrawerProps) {


  

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => onClose()}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={() => onClose()}
      >
        <View style={styles.versionPopup}>
          <Text style={styles.versionTitle}>Bible Version</Text>

          <TouchableOpacity
            style={styles.versionOption}
            onPress={() => {
              setSelectedVersion('LSG');
              onClose();
            }}
          >
            <Ionicons name="book-outline" size={20} color={Colors.light.secondary} />

            <View>
              <Text style={styles.versionName}>LSG Bible</Text>
              <Text style={styles.versionDescription}>
                Louis Segond 1910
              </Text>
            </View>

            {selectedVersion === 'LSG' && (
              <Ionicons
                name="checkmark-circle"
                size={21}
                color={Colors.light.primary}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.versionOption}
            onPress={() => {
              setSelectedVersion('LA_SEMEUR');
              onClose();
            }}
          >
            <Ionicons name="book-outline" size={20} color={Colors.light.secondary} />

            <View>
              <Text style={styles.versionName}>La Semeur</Text>
              <Text style={styles.versionDescription}>
                Bible La Semeur
              </Text>
            </View>

            {selectedVersion === 'LA_SEMEUR' && (
              <Ionicons
                name="checkmark-circle"
                size={21}
                color={Colors.light.primary}
              />
            )}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  )
}


const styles = StyleSheet.create({
  modalOverlay: {
  flex: 1,
  backgroundColor: Colors.light.overlay,
  justifyContent: 'flex-start',
  alignItems: 'flex-start',
  paddingTop: 65,
  paddingLeft: 15,
},

versionPopup: {
  width: 240,
  backgroundColor: Colors.light.background,
  borderRadius: 14,
  paddingVertical: 10,
  elevation: 8,
  shadowColor: Colors.light.shadow,
  shadowOffset: {
    width: 0,
    height: 4,
  },
  shadowOpacity: 0.15,
  shadowRadius: 8,
},

versionTitle: {
  fontSize: 16,
  fontWeight: '700',
  color: Colors.light.secondary,
  paddingHorizontal: 16,
  paddingVertical: 10,
},

versionOption: {
  flexDirection: 'row',
  alignItems: 'center',
  paddingHorizontal: 16,
  paddingVertical: 12,
  gap: 12,
},

versionName: {
  fontSize: 15,
  fontWeight: '600',
  color: Colors.light.secondary,
},

versionDescription: {
  fontSize: 12,
  color: Colors.light.textSecondary,
  marginTop: 2,
},
})