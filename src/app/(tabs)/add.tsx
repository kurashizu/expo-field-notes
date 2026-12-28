import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';

import { DateField } from '@/components/date-field';
import { Button, Input, page, Row, Text, useColors } from '@/components/ui';
import { useSession } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { createItem } from '@/lib/items';
import { ensureReminderPermission, remindersSupported } from '@/lib/reminders';

export default function AddItem() {
  const { t } = useI18n();
  const colors = useColors();
  const session = useSession();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [dueAt, setDueAt] = useState<Date | null>(null);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function pick(source: 'camera' | 'library') {
    setError('');
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) return setError(t('cameraDenied'));
      }
      const launch =
        source === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
      const result = await launch({ mediaTypes: ['images'], quality: 0.6 });
      if (!result.canceled) setPhoto(result.assets[0]);
    } catch (e) {
      // e.g. the iOS simulator has no camera
      setError((e as Error).message);
    }
  }

  async function save() {
    if (!title.trim()) return setError(t('titleRequired'));
    if (dueAt && dueAt.getTime() <= Date.now()) return setError(t('duePast'));
    setBusy(true);
    setError('');
    try {
      const canRemind = dueAt && remindersSupported ? await ensureReminderPermission() : true;
      await createItem({
        userId: session!.user.id,
        title: title.trim(),
        note: note.trim(),
        dueAt,
        photo,
      });
      setTitle('');
      setNote('');
      setDueAt(null);
      setPhoto(null);
      if (!canRemind) Alert.alert(t('reminderDenied'));
      // The list reloads on focus and schedules the reminder from the saved data.
      router.navigate('/');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={page}
      keyboardShouldPersistTaps="handled">
      <Input placeholder={t('title')} value={title} onChangeText={setTitle} maxLength={200} />
      <Input
        placeholder={t('note')}
        value={note}
        onChangeText={setNote}
        maxLength={2000}
        multiline
        style={{ minHeight: 100, textAlignVertical: 'top' }}
      />
      {photo && (
        <Image
          source={{ uri: photo.uri }}
          style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 10 }}
          contentFit="cover"
        />
      )}
      <Row>
        <Button variant="secondary" label={t('takePhoto')} onPress={() => pick('camera')} />
        <Button variant="secondary" label={t('choosePhoto')} onPress={() => pick('library')} />
        {photo && (
          <Button variant="danger" label={t('removePhoto')} onPress={() => setPhoto(null)} />
        )}
      </Row>
      <DateField value={dueAt} onChange={setDueAt} />
      {!remindersSupported && <Text muted>{t('reminderWeb')}</Text>}
      {!!error && <Text style={{ color: colors.danger }}>{error}</Text>}
      <Button label={t('save')} onPress={save} busy={busy} />
    </ScrollView>
  );
}
