import type { ImagePickerAsset } from 'expo-image-picker';

export async function readPhoto(asset: ImagePickerAsset): Promise<ArrayBuffer | Blob> {
  return asset.file ?? (await fetch(asset.uri)).blob();
}
