import { StyleSheet } from 'react-native';
import { colors, fonts } from './tokens';

// No fontWeight here: with custom fonts each weight is its own family.
export const typography = StyleSheet.create({
  logo: {
    fontFamily: fonts.serifBold,
    fontSize: 25,
    color: colors.navyMuted,
  },

  headerAction: {
  fontFamily: fonts.sansSemiBold,
  fontSize: 12,
  color: colors.navy,
  },

  heading: {
    fontFamily: fonts.serifBold,
    fontSize: 24,
    color: colors.textPrimary,
    letterSpacing: -0.6,
  },

  // Line under a heading
  subheading: {
    fontFamily: fonts.serifBold,
    fontSize: 18,
    color: colors.textPrimary,
    marginTop: 4,
  },

  textMedium:{
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textMuted,
    lineHeight:18,
    marginTop:10
  },

  textMediumNavy:{
    fontFamily: fonts.serifBold,
    fontSize: 14,
    color: colors.navy,
    lineHeight:18,
    marginTop:10
  },

  textSmall:{
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight:18,
    opacity: 0.75
  },

  // Small gold uppercase label (e.g. "VERSET DU JOUR")
  label: {
    fontFamily: fonts.sansSemiBold,
    color: colors.gold,
    fontSize: 8,
    lineHeight: 10,
    letterSpacing: 0.9,
  },

  // Large serif quote on dark backgrounds
  quote: {
    fontFamily: fonts.serifBold,
    color: colors.white,
    fontSize: 22,
    lineHeight: 27,
  },

  reference: {
    fontFamily: fonts.sansSemiBold,
    color: colors.gold,
    fontSize: 9,
    lineHeight: 11,
  },

  cardTitle: {
    fontFamily: fonts.serifBold,
    color: colors.navyDark,
    fontSize: 14,
    lineHeight: 20,
  },

  cardSubtitle: {
    fontFamily: fonts.serif,
    color: colors.navyDark,
    fontSize: 14,
    lineHeight: 20,
  },

  // Text inside a small pill
  badge: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.marone,
  },

  // Option title inside a dropdown menu
menuItemTitle: {
  fontFamily: fonts.sansSemiBold,
  fontSize: 15,
  color: colors.textPrimary,
},

// Small description under it
menuItemDescription: {
  fontFamily: fonts.sans,
  fontSize: 12,
  color: colors.textMuted,
  marginTop: 2,
},

});