import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { FirestoreService } from '../services/firestore';
import { CollectionCard } from '../types';

interface CollectionScreenProps {
  navigation: any;
}

export const CollectionScreen: React.FC<CollectionScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [collection, setCollection] = useState<CollectionCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCollection = async () => {
    if (!user) {
      setCollection([]);
      setLoading(false);
      return;
    }

    try {
      const cards = await FirestoreService.getUserCollection(user.uid);
      setCollection(cards);
    } catch (error) {
      Alert.alert('エラー', 'コレクションの読み込みに失敗しました');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCollection();
    }, [user])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadCollection();
  };

  const handleDeleteCard = (card: CollectionCard) => {
    Alert.alert(
      '削除確認',
      `${card.name}をコレクションから削除しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await FirestoreService.deleteCollectionCard(card.id);
              setCollection((prev) => prev.filter((c) => c.id !== card.id));
              Alert.alert('成功', 'カードを削除しました');
            } catch (error) {
              Alert.alert('エラー', 'カードの削除に失敗しました');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const handleUpdateQuantity = (card: CollectionCard, delta: number) => {
    const newQuantity = card.quantity + delta;
    if (newQuantity < 1) {
      handleDeleteCard(card);
      return;
    }

    FirestoreService.updateCollectionCard(card.id, { quantity: newQuantity })
      .then(() => {
        setCollection((prev) =>
          prev.map((c) => (c.id === card.id ? { ...c, quantity: newQuantity } : c))
        );
      })
      .catch((error) => {
        Alert.alert('エラー', '数量の更新に失敗しました');
        console.error(error);
      });
  };

  const getTotalValue = () => {
    return collection.reduce((sum, card) => {
      return sum + (card.price || 0) * card.quantity;
    }, 0);
  };

  const renderCard = ({ item }: { item: CollectionCard }) => (
    <View style={[styles.cardItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="contain" />
      <View style={styles.cardInfo}>
        <Text style={[styles.cardName, { color: colors.text }]} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={[styles.cardSet, { color: colors.textSecondary }]}>
          {item.setName} ({item.setCode.toUpperCase()})
        </Text>
        <Text style={[styles.cardCondition, { color: colors.textSecondary }]}>
          {item.condition} {item.foil ? '(Foil)' : ''}
        </Text>
        {item.price && (
          <Text style={[styles.price, { color: colors.primary }]}>
            ${item.price.toFixed(2)} × {item.quantity} = ${(item.price * item.quantity).toFixed(2)}
          </Text>
        )}
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={[styles.quantityButton, { backgroundColor: colors.border }]}
            onPress={() => handleUpdateQuantity(item, -1)}
          >
            <Text style={[styles.quantityButtonText, { color: colors.text }]}>-</Text>
          </TouchableOpacity>
          <Text style={[styles.quantity, { color: colors.text }]}>{item.quantity}</Text>
          <TouchableOpacity
            style={[styles.quantityButton, { backgroundColor: colors.border }]}
            onPress={() => handleUpdateQuantity(item, 1)}
          >
            <Text style={[styles.quantityButtonText, { color: colors.text }]}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteCard(item)}
      >
        <Text style={[styles.deleteButtonText, { color: colors.error }]}>削除</Text>
      </TouchableOpacity>
    </View>
  );

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            ログインしてコレクションを管理してください
          </Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {collection.length > 0 && (
        <View style={[styles.statsContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>カード数</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {collection.reduce((sum, card) => sum + card.quantity, 0)}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>種類</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>{collection.length}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>総額</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              ${getTotalValue().toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      {collection.length > 0 ? (
        <FlatList
          data={collection}
          renderItem={renderCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        />
      ) : (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            コレクションが空です
          </Text>
          <TouchableOpacity
            style={[styles.searchButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Search')}
          >
            <Text style={styles.searchButtonText}>カードを検索</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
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
  cardSet: {
    fontSize: 12,
    marginBottom: 2,
  },
  cardCondition: {
    fontSize: 12,
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantity: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'center',
  },
  deleteButton: {
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  searchButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
