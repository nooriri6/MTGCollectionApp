import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { FirestoreService } from '../services/firestore';
import { ScryfallCard, CardCondition } from '../types';

interface CardDetailScreenProps {
  route: any;
  navigation: any;
}

export const CardDetailScreen: React.FC<CardDetailScreenProps> = ({ route, navigation }) => {
  const { card } = route.params as { card: ScryfallCard };
  const { colors } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const getCardImage = (card: ScryfallCard): string => {
    if (card.image_uris?.large) {
      return card.image_uris.large;
    }
    if (card.card_faces && card.card_faces[0]?.image_uris?.large) {
      return card.card_faces[0].image_uris.large;
    }
    return '';
  };

  const handleAddToCollection = async () => {
    if (!user) {
      Alert.alert('エラー', 'ログインが必要です');
      return;
    }

    setLoading(true);
    try {
      const imageUrl = getCardImage(card);
      await FirestoreService.addCardToCollection(user.uid, {
        cardId: card.id,
        name: card.name,
        setCode: card.set,
        setName: card.set_name,
        imageUrl,
        quantity: 1,
        condition: 'Near Mint' as CardCondition,
        foil: false,
        price: card.prices?.usd ? parseFloat(card.prices.usd) : undefined,
      });
      Alert.alert('成功', 'コレクションに追加しました');
    } catch (error) {
      Alert.alert('エラー', 'コレクションへの追加に失敗しました');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const imageUri = getCardImage(card);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="contain" />
        ) : (
          <View style={[styles.cardImage, { backgroundColor: colors.border }]}>
            <Text style={{ color: colors.textSecondary }}>No Image</Text>
          </View>
        )}

        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.cardName, { color: colors.text }]}>{card.name}</Text>
          
          {card.mana_cost && (
            <View style={styles.infoRow}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>マナコスト:</Text>
              <Text style={[styles.value, { color: colors.text }]}>{card.mana_cost}</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>タイプ:</Text>
            <Text style={[styles.value, { color: colors.text }]}>{card.type_line}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>セット:</Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {card.set_name} ({card.set.toUpperCase()})
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>レアリティ:</Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {card.rarity.charAt(0).toUpperCase() + card.rarity.slice(1)}
            </Text>
          </View>

          {card.prices?.usd && (
            <View style={styles.infoRow}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>価格:</Text>
              <Text style={[styles.price, { color: colors.primary }]}>${card.prices.usd}</Text>
            </View>
          )}
        </View>

        {card.oracle_text && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>テキスト</Text>
            <Text style={[styles.oracleText, { color: colors.text }]}>{card.oracle_text}</Text>
          </View>
        )}

        {card.flavor_text && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>フレーバーテキスト</Text>
            <Text style={[styles.flavorText, { color: colors.textSecondary }]}>
              {card.flavor_text}
            </Text>
          </View>
        )}

        {card.card_faces && card.card_faces.length > 1 && (
          <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>両面カード</Text>
            {card.card_faces.map((face, index) => (
              <View key={index} style={styles.faceContainer}>
                <Text style={[styles.faceName, { color: colors.text }]}>{face.name}</Text>
                {face.mana_cost && (
                  <Text style={[styles.value, { color: colors.text }]}>{face.mana_cost}</Text>
                )}
                <Text style={[styles.value, { color: colors.textSecondary }]}>{face.type_line}</Text>
                {face.oracle_text && (
                  <Text style={[styles.oracleText, { color: colors.text }]}>{face.oracle_text}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={handleAddToCollection}
          disabled={loading || !user}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.addButtonText}>
              {user ? 'コレクションに追加' : 'ログインが必要です'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  cardImage: {
    width: '100%',
    height: 400,
    borderRadius: 8,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  cardName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 100,
  },
  value: {
    fontSize: 14,
    flex: 1,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  oracleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  flavorText: {
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  faceContainer: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  faceName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  addButton: {
    height: 56,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});
