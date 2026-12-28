import { I18nManager, Platform, ScrollView } from 'react-native';

import { LanguagePicker } from '@/components/language-picker';
import { Button, page, Text, useColors } from '@/components/ui';
import { useSession } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';

export default function Settings() {
  const { t, isRTL } = useI18n();
  const colors = useColors();
  const session = useSession();

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={page}>
      <Text style={{ fontWeight: '600' }}>{t('language')}</Text>
      <LanguagePicker />
      {Platform.OS !== 'web' && I18nManager.isRTL !== isRTL && <Text muted>{t('rtlPending')}</Text>}
      <Text muted style={{ marginTop: 24 }}>{`${t('signedInAs')} ${session?.user.email ?? ''}`}</Text>
      <Button variant="danger" label={t('signOut')} onPress={() => supabase.auth.signOut()} />
    </ScrollView>
  );
}
