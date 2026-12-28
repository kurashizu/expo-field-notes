import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';

import { Button, page, Row, Text, useColors } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { deleteItem, type ItemWithPhoto, listItems, setDone } from '@/lib/items';
import { syncReminders } from '@/lib/reminders';

export default function ItemList() {
  const { t, formatDate } = useI18n();
  const colors = useColors();
  const [items, setItems] = useState<ItemWithPhoto[] | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // Refreshed on every load, so render stays pure.
  const [now, setNow] = useState(0);
  const [confirming, setConfirming] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await listItems();
      setItems(next);
      setNow(Date.now());
      setError('');
      await syncReminders(next, t('reminderTitle'));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [t]);

  // The focus effect does not fire when the tabs remount after signing in again, so load on mount too.
  useEffect(() => {
    // State is only set after the fetch resolves, so this cannot cascade renders.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function run(action: Promise<void>) {
    try {
      await action;
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={page}
      data={items ?? []}
      keyExtractor={(item) => item.id}
      refreshing={refreshing}
      onRefresh={async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
      }}
      ListHeaderComponent={
        error ? (
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.danger }}>{error}</Text>
            <Button variant="secondary" label={t('retry')} onPress={load} />
          </View>
        ) : undefined
      }
      ListEmptyComponent={items && !error ? <Text muted>{t('empty')}</Text> : undefined}
      renderItem={({ item }) => {
        const due = item.due_at ? new Date(item.due_at) : null;
        const overdue = due && !item.done && due.getTime() < now;
        return (
          <View style={{ backgroundColor: colors.card, borderRadius: 14, padding: 12, gap: 8 }}>
            {item.photoUrl && (
              <Image
                source={{ uri: item.photoUrl, cacheKey: item.photo_path! }}
                style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 10 }}
                contentFit="cover"
              />
            )}
            <Text
              style={{
                fontWeight: '600',
                fontSize: 18,
                textDecorationLine: item.done ? 'line-through' : 'none',
              }}>
              {item.title}
            </Text>
            {!!item.note && <Text muted>{item.note}</Text>}
            {due && (
              <Text style={{ color: overdue ? colors.danger : colors.muted }}>
                {`${overdue ? t('overdue') : t('due')}: ${formatDate(due)}`}
              </Text>
            )}
            <Row>
              <Button
                variant="secondary"
                label={item.done ? t('markOpen') : t('markDone')}
                onPress={() => run(setDone(item.id, !item.done))}
              />
              <Button
                variant="danger"
                label={confirming === item.id ? t('confirmDelete') : t('delete')}
                onPress={() => {
                  if (confirming !== item.id) return setConfirming(item.id);
                  setConfirming(null);
                  run(deleteItem(item));
                }}
              />
            </Row>
          </View>
        );
      }}
    />
  );
}
