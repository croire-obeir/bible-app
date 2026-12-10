// components/ScreenHeader.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, common, spacing, typography } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type HeaderAction = {
  icon: IconName;
  onPress: () => void;
  label?: string;               // optional text next to the icon
  accessibilityLabel?: string;  // recommended for icon-only buttons
  color?: string;               // defaults to colors.navy
};

type Props = {
  actions?: HeaderAction[];     // shown on the right, in order
  left?: HeaderAction;          // optional single button on the left (menu, back...)
};

function HeaderButton({ icon, label, onPress, accessibilityLabel, color }: HeaderAction) {
  const tint = color ?? colors.navy;

  return (
    <TouchableOpacity
      style={[styles.button, label ? styles.buttonWithLabel : null]}
      onPress={onPress}
      activeOpacity={0.7}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
    >
      <Ionicons name={icon} size={21} color={tint} />
      {!!label && <Text style={[typography.headerAction, { color: tint }]}>{label}</Text>}
    </TouchableOpacity>
  );
}

export default function CustomHeader({ actions = [], left }: Props) {
  return (
    <View style={common.header}>
      {/* Left slot: empty View keeps the actions pinned to the right */}
      <View style={styles.side}>{left && <HeaderButton {...left} />}</View>

      <View style={styles.actions}>
        {actions.map((action, index) => (
          <HeaderButton key={`${action.icon}-${index}`} {...action} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  side: {
    minWidth: 32,
    alignItems: 'flex-start',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  button: {
    minWidth: 32,
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  buttonWithLabel: {
    paddingHorizontal: spacing.md,
    borderRadius: 16,
    backgroundColor: colors.maroneTint,   // subtle pill so icon + text reads as one button
  },
});