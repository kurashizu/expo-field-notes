import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { type ColorValue, Platform } from 'react-native';

import { useI18n } from '@/lib/i18n';

const icon = (name: ComponentProps<typeof MaterialIcons>['name']) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <MaterialIcons name={name} color={color as string} size={size} />;
  };

export default function TabsLayout() {
  const { t } = useI18n();
  return (
    // Arabic glyphs are clipped in the default label box. Native sizes the bar itself (safe area).
    <Tabs
      screenOptions={{
        tabBarLabelStyle: { fontSize: 12, lineHeight: 18, width: '100%', textAlign: 'center' },
        tabBarStyle: Platform.OS === 'web' ? { height: 62 } : undefined,
      }}>
      <Tabs.Screen name="index" options={{ title: t('list'), tabBarIcon: icon('list') }} />
      <Tabs.Screen name="add" options={{ title: t('add'), tabBarIcon: icon('add-circle-outline') }} />
      <Tabs.Screen name="settings" options={{ title: t('settings'), tabBarIcon: icon('settings') }} />
    </Tabs>
  );
}
