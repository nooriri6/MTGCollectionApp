import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { ScryfallService } from '../services/scryfall';
import { ScryfallCard } from '../types';

interface SearchScreenProps {
  navigation: any;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<ScryfallCard[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      Alert.alert('エラー', '検索キーワードを入力してください');
      return;
    }

    setLoading(true);
    try {
      const cards = await ScryfallService.searchCards({ query: searchQuery });
      setResults(cards);
      if (cards.length === 0) {
        Alert.alert('結果なし', 'カードが見つかりませんでした');
      }
    } catch (error) {
      Alert.alert('エラー', 'カード検索に失敗しました');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getCardImage = (card: ScryfallCard): string => {
    if (card.image_uris?.normal) {
      return card.image_uris.normal;
    }
    if (card.card_faces && card.card_faces[0]?.image_uris?.normal) {
      return card.card_faces[0].image_uris.normal;
    }
    return '';
  };

  const renderCard = ({ item }: { item: ScryfallCard }) => {
    const imageUri = getCardImage(item);
    
    return (
      <TouchableOpacity
        style={[styles.cardItem, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => navigation.navigate('CardDetail', { card: item })}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="contain" />
        ) : (
          <View style={[styles.cardImage, { backgroundColor: colors.border }]}>
            <Text style={{ color: colors.textSecondary }}>No Image</Text>
          </View>
        )}
        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, { color: colors.text }]} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={[styles.cardType, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.type_line}
          </Text>
          {item.mana_cost && (
            <Text style={[styles.manaCost, { color: colors.textSecondary }]}>
              {item.mana_cost}
            </Text>
          )}
          {item.prices?.usd && (
            <Text style={[styles.price, { color: colors.primary }]}>
              ${item.prices.usd}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.searchContainer}>
        <TextInput
          style={[styles.searchInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="カード名を検索..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity
          style={[styles.searchButton, { backgroundColor: colors.primary }]}
          onPress={handleSearch}
          disabled={loading}
        >
          <Text style={styles.searchButtonText}>検索</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          renderItem={renderCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            カードを検索してください
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  searchButton: {
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  cardItem: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  cardImage: {
    width: 80,
    height: 112,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  cardName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardType: {
    fontSize: 14,
    marginBottom: 4,
  },
  manaCost: {
    fontSize: 14,
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
});
