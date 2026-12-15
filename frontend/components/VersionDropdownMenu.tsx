// components/DropdownMenu.tsx
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, radius, spacing, typography } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type MenuItem = {
  id: string;
  title: string;
  description?: string;
  icon?: IconName;
};

// Position of the button the menu opens from (from measureInWindow)
export type Anchor = { x: number; y: number; width: number; height: number };

type Props = {
  visible: boolean;
  onClose: () => void;
  anchor: Anchor | null;
  title?: string;
  items: MenuItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
};

export default function VersionDropdownMenu({
  visible,
  onClose,
  anchor,
  title,
  items,
  selectedId,
  onSelect,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();

  // Open just under the button, right edge aligned with the button's right edge
  const top = anchor ? anchor.y + anchor.height + 6 : 0;
  const right = anchor
    ? Math.max(screenWidth - (anchor.x + anchor.width), spacing.lg)
    : spacing.lg;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent   // keeps Android coordinates identical to measureInWindow
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View
          style={[styles.popup, { top, right }]}
          onStartShouldSetResponder={() => true}  // taps on the popup itself don't close it
        >
          {!!title && <Text style={[typography.cardTitle, styles.title]}>{title}</Text>}

          {items.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.item}
              activeOpacity={0.7}
              onPress={() => {
                onSelect(item.id);
                onClose();
              }}
            >
              {!!item.icon && <Ionicons name={item.icon} size={20} color={colors.navy} />}

              <View style={styles.itemText}>
                <Text style={typography.menuItemTitle}>{item.title}</Text>
                {!!item.description && (
                  <Text style={typography.menuItemDescription}>{item.description}</Text>
                )}
              </View>

              {selectedId === item.id && (
                <Ionicons name="checkmark-circle" size={21} color={colors.marone} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  popup: {
    position: 'absolute',
    width: 250,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.maroneBorder,
    paddingVertical: spacing.md,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  title: {
    paddingHorizontal: spacing.lg + 4,
    paddingVertical: spacing.md + 2,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg + 4,
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
  itemText: {
    flex: 1,
  },
});