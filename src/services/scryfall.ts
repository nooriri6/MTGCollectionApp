import axios from 'axios';
import { ScryfallCard, SearchFilters } from '../types';

const SCRYFALL_API_BASE = 'https://api.scryfall.com';

export class ScryfallService {
  static async searchCards(filters: SearchFilters): Promise<ScryfallCard[]> {
    try {
      let query = filters.query;
      
      if (filters.colors && filters.colors.length > 0) {
        query += ` c:${filters.colors.join('')}`;
      }
      
      if (filters.type) {
        query += ` t:${filters.type}`;
      }
      
      if (filters.rarity) {
        query += ` r:${filters.rarity}`;
      }
      
      if (filters.set) {
        query += ` s:${filters.set}`;
      }

      const response = await axios.get(`${SCRYFALL_API_BASE}/cards/search`, {
        params: {
          q: query,
          order: 'name',
          unique: 'cards',
        },
      });

      return response.data.data || [];
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return [];
      }
      console.error('Error searching cards:', error);
      throw error;
    }
  }

  static async getCardById(id: string): Promise<ScryfallCard | null> {
    try {
      const response = await axios.get(`${SCRYFALL_API_BASE}/cards/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching card:', error);
      return null;
    }
  }

  static async getCardByName(name: string): Promise<ScryfallCard | null> {
    try {
      const response = await axios.get(`${SCRYFALL_API_BASE}/cards/named`, {
        params: { fuzzy: name },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching card by name:', error);
      return null;
    }
  }

  static async getRandomCard(): Promise<ScryfallCard | null> {
    try {
      const response = await axios.get(`${SCRYFALL_API_BASE}/cards/random`);
      return response.data;
    } catch (error) {
      console.error('Error fetching random card:', error);
      return null;
    }
  }

  static async autocomplete(query: string): Promise<string[]> {
    try {
      const response = await axios.get(`${SCRYFALL_API_BASE}/cards/autocomplete`, {
        params: { q: query },
      });
      return response.data.data || [];
    } catch (error) {
      console.error('Error autocompleting:', error);
      return [];
    }
  }
}
