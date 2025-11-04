export interface ScryfallCard {
  id: string;
  name: string;
  mana_cost?: string;
  cmc: number;
  type_line: string;
  oracle_text?: string;
  flavor_text?: string;
  colors?: string[];
  color_identity?: string[];
  set: string;
  set_name: string;
  rarity: string;
  image_uris?: {
    small: string;
    normal: string;
    large: string;
    png: string;
    art_crop: string;
    border_crop: string;
  };
  card_faces?: Array<{
    name: string;
    mana_cost?: string;
    type_line: string;
    oracle_text?: string;
    image_uris?: {
      small: string;
      normal: string;
      large: string;
      png: string;
    };
  }>;
  prices?: {
    usd?: string;
    usd_foil?: string;
    eur?: string;
    eur_foil?: string;
  };
  legalities: {
    standard: string;
    modern: string;
    legacy: string;
    vintage: string;
    commander: string;
  };
}

export type CardCondition = 'Near Mint' | 'Lightly Played' | 'Moderately Played' | 'Heavily Played' | 'Damaged';

export interface CollectionCard {
  id: string;
  cardId: string;
  userId: string;
  name: string;
  setCode: string;
  setName: string;
  imageUrl: string;
  quantity: number;
  condition: CardCondition;
  foil: boolean;
  price?: number;
  addedAt: number;
}

export interface Deck {
  id: string;
  userId: string;
  name: string;
  description?: string;
  format?: string;
  cards: DeckCard[];
  createdAt: number;
  updatedAt: number;
}

export interface DeckCard {
  cardId: string;
  name: string;
  imageUrl: string;
  quantity: number;
  cmc: number;
  type: string;
  colors?: string[];
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface SearchFilters {
  query: string;
  colors?: string[];
  type?: string;
  rarity?: string;
  set?: string;
}
