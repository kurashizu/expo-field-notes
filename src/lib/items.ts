import type { ImagePickerAsset } from 'expo-image-picker';

import { readPhoto } from './read-photo';
import { supabase } from './supabase';

export type Item = {
  id: string;
  user_id: string;
  title: string;
  note: string | null;
  photo_path: string | null;
  due_at: string | null;
  done: boolean;
  created_at: string;
};

export type ItemWithPhoto = Item & { photoUrl?: string };

const bucket = () => supabase.storage.from('photos');

export async function listItems(): Promise<ItemWithPhoto[]> {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  const items = data as Item[];

  const paths = items.flatMap((item) => (item.photo_path ? [item.photo_path] : []));
  if (paths.length === 0) return items;
  const { data: signed } = await bucket().createSignedUrls(paths, 3600);
  const urls = new Map(signed?.map((s) => [s.path, s.signedUrl]));
  return items.map((item) => ({ ...item, photoUrl: urls.get(item.photo_path) ?? undefined }));
}

export async function createItem(input: {
  userId: string;
  title: string;
  note: string;
  dueAt: Date | null;
  photo: ImagePickerAsset | null;
}) {
  let photoPath: string | null = null;
  if (input.photo) {
    const contentType = input.photo.mimeType ?? 'image/jpeg';
    const ext = contentType.split('/')[1];
    photoPath = `${input.userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await bucket().upload(photoPath, await readPhoto(input.photo), {
      contentType,
    });
    if (error) throw error;
  }

  const { error } = await supabase.from('items').insert({
    title: input.title,
    note: input.note || null,
    due_at: input.dueAt?.toISOString() ?? null,
    photo_path: photoPath,
  });
  if (error) {
    if (photoPath) await bucket().remove([photoPath]);
    throw error;
  }
}

export async function setDone(id: string, done: boolean) {
  const { error } = await supabase.from('items').update({ done }).eq('id', id);
  if (error) throw error;
}

export async function deleteItem(item: Item) {
  const { error } = await supabase.from('items').delete().eq('id', item.id);
  if (error) throw error;
  if (item.photo_path) await bucket().remove([item.photo_path]);
}
