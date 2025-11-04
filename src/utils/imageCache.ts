import AsyncStorage from '@react-native-async-storage/async-storage';

const IMAGE_CACHE_PREFIX = '@image_cache_';

export class ImageCache {
  static async getCachedImage(url: string): Promise<string | null> {
    try {
      const cachedData = await AsyncStorage.getItem(IMAGE_CACHE_PREFIX + url);
      return cachedData;
    } catch (error) {
      console.error('Error getting cached image:', error);
      return null;
    }
  }

  static async cacheImage(url: string, base64Data: string): Promise<void> {
    try {
      await AsyncStorage.setItem(IMAGE_CACHE_PREFIX + url, base64Data);
    } catch (error) {
      console.error('Error caching image:', error);
    }
  }

  static async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((key) => key.startsWith(IMAGE_CACHE_PREFIX));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  static async getCacheSize(): Promise<number> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((key) => key.startsWith(IMAGE_CACHE_PREFIX));
      return cacheKeys.length;
    } catch (error) {
      console.error('Error getting cache size:', error);
      return 0;
    }
  }
}
