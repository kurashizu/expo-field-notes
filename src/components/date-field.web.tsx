import { createElement } from 'react';
import { View } from 'react-native';

import { useI18n } from '@/lib/i18n';

import type { DateFieldProps } from './date-field';
import { Text, useColors } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');
const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function DateField({ value, onChange }: DateFieldProps) {
  const { t } = useI18n();
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Text>{t('due')}</Text>
      {createElement('input', {
        type: 'datetime-local',
        'aria-label': t('due'),
        value: value ? toLocalInput(value) : '',
        onChange: (e: { target: { value: string } }) =>
          onChange(e.target.value ? new Date(e.target.value) : null),
        style: {
          background: colors.card,
          color: colors.text,
          border: 0,
          borderRadius: 10,
          padding: 12,
          fontSize: 16,
        },
      })}
    </View>
  );
}
