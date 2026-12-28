import type { Item } from './items';

// expo-notifications cannot schedule local notifications on web.
export const remindersSupported = false;
export async function ensureReminderPermission() {
  return false;
}
export async function syncReminders(_items: Item[], _title: string) {}
export async function clearReminders() {}
