import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type DrawerProps = { 
  visible: boolean; 
  onClose: () => void; 
  selectedVersion?: string; 
  setSelectedVersion?: (version: string) => void;
};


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
            <Ionicons name="book-outline" size={20} color="#0A2D55" />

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
                color="#0A2D55"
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
            <Ionicons name="book-outline" size={20} color="#0A2D55" />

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
                color="#0A2D55"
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
  backgroundColor: 'rgba(0, 0, 0, 0.25)',
  justifyContent: 'flex-start',
  alignItems: 'flex-start',
  paddingTop: 65,
  paddingLeft: 15,
},

versionPopup: {
  width: 240,
  backgroundColor: '#FFFFFF',
  borderRadius: 14,
  paddingVertical: 10,
  elevation: 8,
  shadowColor: '#000',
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
  color: '#0A2D55',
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
  color: '#222',
},

versionDescription: {
  fontSize: 12,
  color: '#777',
  marginTop: 2,
},
})