import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { Item } from './items';

export const remindersSupported = true;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureReminderPermission() {
  // Android 13+ only shows the permission prompt once a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('due', {
      name: 'Due reminders',
      importance: AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

// One queue, so a slow sync cannot interleave with a newer sync or a sign-out.
let queue: Promise<unknown> = Promise.resolve();
const enqueue = (job: () => Promise<void>) => {
  queue = queue.then(job).catch((error) => console.warn('reminders', error));
  return queue;
};

/** Makes the scheduled notifications match the items on the server. */
export function syncReminders(items: Item[], title: string) {
  return enqueue(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const upcoming = items
      .filter((item) => !item.done && item.due_at && Date.parse(item.due_at) > Date.now())
      .sort((a, b) => Date.parse(a.due_at!) - Date.parse(b.due_at!))
      .slice(0, 60); // iOS keeps at most 64 pending notifications
    // A new install or second device has due items but has never asked for permission.
    if (upcoming.length === 0 || !(await ensureReminderPermission())) return;

    for (const item of upcoming) {
      await Notifications.scheduleNotificationAsync({
        identifier: item.id,
        content: { title, body: item.title },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(item.due_at!),
          channelId: 'due',
        },
      });
    }
  });
}

export function clearReminders() {
  return enqueue(() => Notifications.cancelAllScheduledNotificationsAsync());
}
