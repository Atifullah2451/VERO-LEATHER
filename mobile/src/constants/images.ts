import type { ImageSourcePropType } from 'react-native';
import type { AssetKey } from '../types';

export const LOCAL_IMAGES: Record<AssetKey, ImageSourcePropType> = {
  hero: require('../../assets/images/hero.jpg'),
  jackets: require('../../assets/images/jackets.jpg'),
  bags: require('../../assets/images/bags.jpg'),
  shoes: require('../../assets/images/shoes.jpg'),
  wallets: require('../../assets/images/wallets.jpg'),
  atelier: require('../../assets/images/atelier.jpg'),
};

export const PRODUCT_PHOTO_PLACEHOLDER = 'products/photo-coming-soon.png';

const PRODUCT_IMAGES: Record<string, ImageSourcePropType> = {
  'products/m-jkt-01-obsidian-black.jpg': require('../../assets/products/m-jkt-01-obsidian-black.jpg'),
  'products/m-jkt-01-dark-espresso.png': require('../../assets/products/m-jkt-01-dark-espresso.png'),
  'products/m-jkt-02-saddle-brown.png': require('../../assets/products/m-jkt-02-saddle-brown.png'),
  'products/m-jkt-03-burgundy.jpg': require('../../assets/products/m-jkt-03-burgundy.jpg'),
  'products/m-jkt-03-dark-espresso.png': require('../../assets/products/m-jkt-03-dark-espresso.png'),
  'products/m-sho-01-dark-espresso.png': require('../../assets/products/m-sho-01-dark-espresso.png'),
  'products/m-sho-01-cognac.jpg': require('../../assets/products/m-sho-01-cognac.jpg'),
  'products/m-sho-02-black.jpg': require('../../assets/products/m-sho-02-black.jpg'),
  'products/m-sho-02-espresso.png': require('../../assets/products/m-sho-02-espresso.png'),
  'products/m-sho-03-obsidian-black.jpg': require('../../assets/products/m-sho-03-obsidian-black.jpg'),
  'products/m-sho-03-obsidian-black.png': require('../../assets/products/m-sho-03-obsidian-black.png'),
  'products/m-blt-01-cognac.png': require('../../assets/products/m-blt-01-cognac.png'),
  'products/m-blt-01-dark-espresso.jpg': require('../../assets/products/m-blt-01-dark-espresso.jpg'),
  'products/m-blt-02-espresso.png': require('../../assets/products/m-blt-02-espresso.png'),
  'products/m-blt-02-black.jpg': require('../../assets/products/m-blt-02-black.jpg'),
  'products/m-blt-03-black.jpg': require('../../assets/products/m-blt-03-black.jpg'),
  'products/m-blt-03-saddle-brown.png': require('../../assets/products/m-blt-03-saddle-brown.png'),
  'products/m-wlt-01-cognac.png': require('../../assets/products/m-wlt-01-cognac.png'),
  'products/m-wlt-02-dark-espresso.png': require('../../assets/products/m-wlt-02-dark-espresso.png'),
  'products/m-wlt-03-walnut.png': require('../../assets/products/m-wlt-03-walnut.png'),
  'products/m-bag-01-cognac.png': require('../../assets/products/m-bag-01-cognac.png'),
  'products/m-bag-02-dark-espresso.png': require('../../assets/products/m-bag-02-dark-espresso.png'),
  'products/m-bag-03-saddle-brown.png': require('../../assets/products/m-bag-03-saddle-brown.png'),
  'products/w-jkt-01-dark-espresso.png': require('../../assets/products/w-jkt-01-dark-espresso.png'),
  'products/w-jkt-02-espresso.png': require('../../assets/products/w-jkt-02-espresso.png'),
  'products/w-jkt-03-taupe.png': require('../../assets/products/w-jkt-03-taupe.png'),
  'products/w-sho-01-dark-espresso.png': require('../../assets/products/w-sho-01-dark-espresso.png'),
  'products/w-sho-02-oxblood.png': require('../../assets/products/w-sho-02-oxblood.png'),
  'products/w-sho-03-cognac.png': require('../../assets/products/w-sho-03-cognac.png'),
  'products/w-blt-01-cognac.png': require('../../assets/products/w-blt-01-cognac.png'),
  'products/w-blt-01-dark-espresso.jpg': require('../../assets/products/w-blt-01-dark-espresso.jpg'),
  'products/w-blt-02-warm-sand.png': require('../../assets/products/w-blt-02-warm-sand.png'),
  'products/w-wlt-01-cognac.png': require('../../assets/products/w-wlt-01-cognac.png'),
  'products/w-wlt-02-warm-sand.png': require('../../assets/products/w-wlt-02-warm-sand.png'),
  'products/w-bag-01-cognac.png': require('../../assets/products/w-bag-01-cognac.png'),
  'products/w-bag-02-saddle-brown.png': require('../../assets/products/w-bag-02-saddle-brown.png'),
  'products/w-bag-03-espresso.png': require('../../assets/products/w-bag-03-espresso.png'),
};

const PHOTO_COMING_SOON = require('../../assets/products/photo-coming-soon.png');

function colorSlug(color: string): string {
  return color.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function productImageForColor(
  imageKeys: string | string[] | undefined | null,
  color: string
): string {
  const candidates = (Array.isArray(imageKeys) ? imageKeys : [imageKeys]).filter(
    (key): key is string => Boolean(key && key !== PRODUCT_PHOTO_PLACEHOLDER)
  );
  const suffix = `-${colorSlug(color)}.`;
  return candidates.find((key) => key.startsWith('products/') && key.includes(suffix)) || PRODUCT_PHOTO_PLACEHOLDER;
}

export function resolveImageSource(
  keyOrUrl: string | string[] | undefined | null,
  color?: string
): ImageSourcePropType {
  if (!keyOrUrl || keyOrUrl === PRODUCT_PHOTO_PLACEHOLDER) return PHOTO_COMING_SOON;
  const safeKey = color
    ? productImageForColor(keyOrUrl, color)
    : Array.isArray(keyOrUrl)
      ? keyOrUrl[0]
      : keyOrUrl;
  return PRODUCT_IMAGES[safeKey || PRODUCT_PHOTO_PLACEHOLDER] || PHOTO_COMING_SOON;
}
