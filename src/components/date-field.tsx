import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { useI18n } from '@/lib/i18n';

import { Button, Row, Text } from './ui';

export type DateFieldProps = { value: Date | null; onChange: (value: Date | null) => void };

export function DateField({ value, onChange }: DateFieldProps) {
  const { t, formatDate, language } = useI18n();
  // Android has no combined dialog: ask for the date, then the time.
  const [step, setStep] = useState<'date' | 'time' | null>(null);

  const start = () => {
    onChange(value ?? new Date(Date.now() + 60 * 60 * 1000));
    if (Platform.OS === 'android') setStep('date');
  };

  return (
    <View style={{ gap: 8 }}>
      {value && <Text>{`${t('due')}: ${formatDate(value)}`}</Text>}
      <Row>
        {(Platform.OS === 'android' || !value) && (
          <Button variant="secondary" label={t('setDue')} onPress={start} />
        )}
        {value && <Button variant="secondary" label={t('clearDue')} onPress={() => onChange(null)} />}
      </Row>
      {Platform.OS === 'ios' && value && (
        <DateTimePicker
          value={value}
          mode="datetime"
          locale={language}
          onValueChange={(_, date) => onChange(date)}
        />
      )}
      {Platform.OS === 'android' && value && step && (
        <DateTimePicker
          key={step}
          value={value}
          mode={step}
          onValueChange={(_, date) => {
            setStep(step === 'date' ? 'time' : null);
            onChange(date);
          }}
          onDismiss={() => setStep(null)}
        />
      )}
    </View>
  );
}
