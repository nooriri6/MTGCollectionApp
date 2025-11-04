import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { CollectionCard, Deck, DeckCard } from '../types';

const COLLECTIONS_COLLECTION = 'collections';
const DECKS_COLLECTION = 'decks';

export class FirestoreService {
  static async addCardToCollection(
    userId: string,
    cardData: Omit<CollectionCard, 'id' | 'userId' | 'addedAt'>
  ): Promise<string> {
    const collectionRef = collection(db, COLLECTIONS_COLLECTION);
    const docRef = await addDoc(collectionRef, {
      ...cardData,
      userId,
      addedAt: Timestamp.now().toMillis(),
    });
    return docRef.id;
  }

  static async getUserCollection(userId: string): Promise<CollectionCard[]> {
    const collectionRef = collection(db, COLLECTIONS_COLLECTION);
    const q = query(
      collectionRef,
      where('userId', '==', userId),
      orderBy('addedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as CollectionCard[];
  }

  static async updateCollectionCard(
    cardId: string,
    updates: Partial<Omit<CollectionCard, 'id' | 'userId' | 'cardId'>>
  ): Promise<void> {
    const docRef = doc(db, COLLECTIONS_COLLECTION, cardId);
    await updateDoc(docRef, updates);
  }

  static async deleteCollectionCard(cardId: string): Promise<void> {
    const docRef = doc(db, COLLECTIONS_COLLECTION, cardId);
    await deleteDoc(docRef);
  }

  static async getCollectionCard(cardId: string): Promise<CollectionCard | null> {
    const docRef = doc(db, COLLECTIONS_COLLECTION, cardId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as CollectionCard;
    }
    return null;
  }

  static async createDeck(
    userId: string,
    deckData: Omit<Deck, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    const decksRef = collection(db, DECKS_COLLECTION);
    const now = Timestamp.now().toMillis();
    const docRef = await addDoc(decksRef, {
      ...deckData,
      userId,
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  }

  static async getUserDecks(userId: string): Promise<Deck[]> {
    const decksRef = collection(db, DECKS_COLLECTION);
    const q = query(
      decksRef,
      where('userId', '==', userId),
      orderBy('updatedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Deck[];
  }

  static async getDeck(deckId: string): Promise<Deck | null> {
    const docRef = doc(db, DECKS_COLLECTION, deckId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Deck;
    }
    return null;
  }

  static async updateDeck(
    deckId: string,
    updates: Partial<Omit<Deck, 'id' | 'userId' | 'createdAt'>>
  ): Promise<void> {
    const docRef = doc(db, DECKS_COLLECTION, deckId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: Timestamp.now().toMillis(),
    });
  }

  static async deleteDeck(deckId: string): Promise<void> {
    const docRef = doc(db, DECKS_COLLECTION, deckId);
    await deleteDoc(docRef);
  }

  static async addCardToDeck(deckId: string, card: DeckCard): Promise<void> {
    const deck = await this.getDeck(deckId);
    if (!deck) throw new Error('Deck not found');

    const existingCardIndex = deck.cards.findIndex((c) => c.cardId === card.cardId);
    if (existingCardIndex >= 0) {
      deck.cards[existingCardIndex].quantity += card.quantity;
    } else {
      deck.cards.push(card);
    }

    await this.updateDeck(deckId, { cards: deck.cards });
  }

  static async removeCardFromDeck(deckId: string, cardId: string): Promise<void> {
    const deck = await this.getDeck(deckId);
    if (!deck) throw new Error('Deck not found');

    deck.cards = deck.cards.filter((c) => c.cardId !== cardId);
    await this.updateDeck(deckId, { cards: deck.cards });
  }

  static async updateDeckCardQuantity(
    deckId: string,
    cardId: string,
    quantity: number
  ): Promise<void> {
    const deck = await this.getDeck(deckId);
    if (!deck) throw new Error('Deck not found');

    const card = deck.cards.find((c) => c.cardId === cardId);
    if (card) {
      card.quantity = quantity;
      await this.updateDeck(deckId, { cards: deck.cards });
    }
  }
}
