// components/ScreenHeader.tsx
import React, { useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors, common, spacing, typography } from '@/theme';
import VersionDropdownMenu, { type Anchor, type MenuItem } from './VersionDropdownMenu';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type HeaderAction = {
  icon: IconName;
  onPress?: () => void;          // plain button
  label?: string;                // optional text next to the icon
  accessibilityLabel?: string;   // recommended for icon-only buttons
  color?: string;                // defaults to colors.navy
  showDot?: boolean;             // red dot at the top right of the button
  menu?: {                       // if set, tapping opens a dropdown instead of calling onPress
    title?: string;
    items: MenuItem[];
    selectedId?: string;
    onSelect: (id: string) => void;
  };
};

type Props = {
  actions?: HeaderAction[];      // shown on the right, in order
  left?: HeaderAction;           // optional single button on the left (back, ...)
};

function HeaderButton({
  icon,
  label,
  onPress,
  accessibilityLabel,
  color,
  menu,
  showDot,
}: HeaderAction) {
  const tint = color ?? colors.navy;
  const wrapperRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<Anchor | null>(null);

  const handlePress = () => {
    if (menu) {
      wrapperRef.current?.measureInWindow((x, y, width, height) => {
        setAnchor({ x, y, width, height });
        setOpen(true);
      });
    } else {
      onPress?.();
    }
  };

  return (
    <>
      <View ref={wrapperRef} collapsable={false}>
        <TouchableOpacity
          style={[styles.button, label ? styles.buttonWithLabel : null]}
          onPress={handlePress}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? label}
        >
          <Ionicons name={icon} size={21} color={tint} />
          {!!label && <Text style={[typography.headerAction, { color: tint }]}>{label}</Text>}
          {!!menu && !!label && <Ionicons name="chevron-down" size={12} color={tint} />}
          {!!showDot && <View style={styles.dot} pointerEvents="none" />}
        </TouchableOpacity>
      </View>

      {!!menu && (
        <VersionDropdownMenu
          visible={open}
          onClose={() => setOpen(false)}
          anchor={anchor}
          title={menu.title}
          items={menu.items}
          selectedId={menu.selectedId}
          onSelect={menu.onSelect}
        />
      )}
    </>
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
    backgroundColor: colors.white,
  },
  dot: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E53935', // swap for a theme red if you have one
    borderWidth: 1.5,
    borderColor: colors.white,  // match your header background
  },
});