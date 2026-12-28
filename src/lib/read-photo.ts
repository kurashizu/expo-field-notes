import { File } from 'expo-file-system';
import type { ImagePickerAsset } from 'expo-image-picker';

export function readPhoto(asset: ImagePickerAsset): Promise<ArrayBuffer | Blob> {
  return new File(asset.uri).arrayBuffer();
}
