import React, { ReactNode } from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/constants/theme';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
}

export function Screen({ children, scroll = false, edges = ['top'] }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const paddingTop = edges.includes('top') ? insets.top : 0;
  const paddingBottom = edges.includes('bottom') ? insets.bottom : 0;

  const containerStyle = {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop,
    paddingBottom,
  };

  if (scroll) {
    return (
      <ScrollView style={containerStyle} contentContainerStyle={styles.scrollContent}>
        {children}
      </ScrollView>
    );
  }

  return <View style={containerStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
});
