import { useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LanguagePicker } from '@/components/language-picker';
import { Button, Input, page, Text, useColors } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { Key } from '@/lib/strings';
import { isConfigured, supabase } from '@/lib/supabase';

const AUTH_ERRORS: Partial<Record<string, Key>> = {
  invalid_credentials: 'wrongCredentials',
  user_already_exists: 'alreadyRegistered',
  weak_password: 'weakPassword',
  validation_failed: 'invalidEmail',
  email_address_invalid: 'invalidEmail',
};

export default function SignIn() {
  const { t } = useI18n();
  const colors = useColors();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(mode: 'in' | 'up') {
    if (!email.trim() || !password) return setMessage(t('credentialsRequired'));
    setBusy(true);
    setMessage('');
    const credentials = { email: email.trim(), password };
    const { data, error } =
      mode === 'in'
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp(credentials);
    setBusy(false);
    if (error) {
      const key = AUTH_ERRORS[error.code ?? ''];
      setMessage(key ? t(key) : error.message);
    }
    else if (!data.session) setMessage(t('checkEmail'));
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={page} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 28, fontWeight: '700', marginVertical: 24 }}>Field Notes</Text>
        {!isConfigured && <Text style={{ color: colors.danger }}>{t('notConfigured')}</Text>}
        <Input
          placeholder={t('email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
        />
        <Input
          placeholder={t('password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
        />
        {!!message && <Text>{message}</Text>}
        <Button label={t('signIn')} onPress={() => submit('in')} busy={busy} />
        <Button label={t('signUp')} variant="secondary" onPress={() => submit('up')} busy={busy} />
        <Text muted style={{ marginTop: 24 }}>
          {t('language')}
        </Text>
        <LanguagePicker />
      </ScrollView>
    </SafeAreaView>
  );
}
