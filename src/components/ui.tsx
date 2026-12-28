import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text as RNText,
  TextInput,
  type TextInputProps,
  type TextProps,
  useColorScheme,
  View,
} from 'react-native';

import { useI18n } from '@/lib/i18n';

export function useColors() {
  return useColorScheme() === 'dark'
    ? { text: '#fff', muted: '#a0a4ab', bg: '#000', card: '#1c1d1f', accent: '#4c9dff', danger: '#ff6b6b' }
    : { text: '#111', muted: '#60646c', bg: '#fff', card: '#f0f0f3', accent: '#1668dc', danger: '#c62828' };
}

/** Native swaps left/right under RTL, so 'left' means "start" there. Web does not. */
function useStartAlign() {
  const { isRTL } = useI18n();
  return Platform.OS === 'web' && isRTL ? ('right' as const) : ('left' as const);
}

export function Text({ style, muted, ...props }: TextProps & { muted?: boolean }) {
  const colors = useColors();
  const textAlign = useStartAlign();
  return (
    <RNText
      style={[{ color: muted ? colors.muted : colors.text, fontSize: 16, textAlign }, style]}
      {...props}
    />
  );
}

export function Input({ style, ...props }: TextInputProps) {
  const colors = useColors();
  const textAlign = useStartAlign();
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      accessibilityLabel={props.placeholder}
      style={[
        { backgroundColor: colors.card, color: colors.text, borderRadius: 10, padding: 14, fontSize: 16, textAlign },
        style,
      ]}
      {...props}
    />
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  busy,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  busy?: boolean;
}) {
  const colors = useColors();
  const primary = variant === 'primary';
  const color = primary ? '#fff' : variant === 'danger' ? colors.danger : colors.accent;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: primary ? colors.accent : colors.card,
        borderRadius: 10,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
        opacity: pressed || busy ? 0.6 : 1,
      })}>
      {busy ? (
        <ActivityIndicator color={color} />
      ) : (
        <RNText style={{ color, fontSize: 16, fontWeight: '600' }}>{label}</RNText>
      )}
    </Pressable>
  );
}

export function Row({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}

/** Centres content on wide web screens. */
export const page = { padding: 16, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' } as const;
