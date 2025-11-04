import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { FirestoreService } from '../services/firestore';
import { Deck } from '../types';

interface DecksScreenProps {
  navigation: any;
}

export const DecksScreen: React.FC<DecksScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckDescription, setNewDeckDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const loadDecks = async () => {
    if (!user) {
      setDecks([]);
      setLoading(false);
      return;
    }

    try {
      const userDecks = await FirestoreService.getUserDecks(user.uid);
      setDecks(userDecks);
    } catch (error) {
      Alert.alert('エラー', 'デッキの読み込みに失敗しました');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDecks();
    }, [user])
  );

  const handleCreateDeck = async () => {
    if (!newDeckName.trim()) {
      Alert.alert('エラー', 'デッキ名を入力してください');
      return;
    }

    if (!user) {
      Alert.alert('エラー', 'ログインが必要です');
      return;
    }

    setCreating(true);
    try {
      const deckId = await FirestoreService.createDeck(user.uid, {
        name: newDeckName,
        description: newDeckDescription,
        cards: [],
      });
      Alert.alert('成功', 'デッキを作成しました');
      setModalVisible(false);
      setNewDeckName('');
      setNewDeckDescription('');
      loadDecks();
    } catch (error) {
      Alert.alert('エラー', 'デッキの作成に失敗しました');
      console.error(error);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteDeck = (deck: Deck) => {
    Alert.alert(
      '削除確認',
      `${deck.name}を削除しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await FirestoreService.deleteDeck(deck.id);
              setDecks((prev) => prev.filter((d) => d.id !== deck.id));
              Alert.alert('成功', 'デッキを削除しました');
            } catch (error) {
              Alert.alert('エラー', 'デッキの削除に失敗しました');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const getManaCurve = (deck: Deck) => {
    const curve: { [key: number]: number } = {};
    deck.cards.forEach((card) => {
      const cmc = Math.min(card.cmc, 7);
      curve[cmc] = (curve[cmc] || 0) + card.quantity;
    });
    return curve;
  };

  const renderDeck = ({ item }: { item: Deck }) => {
    const totalCards = item.cards.reduce((sum, card) => sum + card.quantity, 0);
    const manaCurve = getManaCurve(item);

    return (
      <TouchableOpacity
        style={[styles.deckItem, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => navigation.navigate('DeckDetail', { deckId: item.id })}
      >
        <View style={styles.deckHeader}>
          <Text style={[styles.deckName, { color: colors.text }]}>{item.name}</Text>
          <TouchableOpacity onPress={() => handleDeleteDeck(item)}>
            <Text style={[styles.deleteText, { color: colors.error }]}>削除</Text>
          </TouchableOpacity>
        </View>
        {item.description && (
          <Text style={[styles.deckDescription, { color: colors.textSecondary }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        <View style={styles.deckStats}>
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            カード数: {totalCards}
          </Text>
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            種類: {item.cards.length}
          </Text>
        </View>
        <View style={styles.manaCurveContainer}>
          <Text style={[styles.manaCurveLabel, { color: colors.textSecondary }]}>マナカーブ:</Text>
          <View style={styles.manaCurve}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((cmc) => (
              <View key={cmc} style={styles.manaCurveBar}>
                <Text style={[styles.manaCurveCount, { color: colors.text }]}>
                  {manaCurve[cmc] || 0}
                </Text>
                <View
                  style={[
                    styles.manaCurveBarFill,
                    {
                      backgroundColor: colors.primary,
                      height: Math.min((manaCurve[cmc] || 0) * 3, 60),
                    },
                  ]}
                />
                <Text style={[styles.manaCurveCmc, { color: colors.textSecondary }]}>
                  {cmc === 7 ? '7+' : cmc}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            ログインしてデッキを管理してください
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
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: colors.primary }]}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.createButtonText}>+ 新規デッキ</Text>
        </TouchableOpacity>
      </View>

      {decks.length > 0 ? (
        <FlatList
          data={decks}
          renderItem={renderDeck}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      ) : (
        <View style={styles.centerContainer}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            デッキがありません
          </Text>
        </View>
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>新規デッキ作成</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="デッキ名"
              placeholderTextColor={colors.textSecondary}
              value={newDeckName}
              onChangeText={setNewDeckName}
            />
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="説明（任意）"
              placeholderTextColor={colors.textSecondary}
              value={newDeckDescription}
              onChangeText={setNewDeckDescription}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.border }]}
                onPress={() => {
                  setModalVisible(false);
                  setNewDeckName('');
                  setNewDeckDescription('');
                }}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={handleCreateDeck}
                disabled={creating}
              >
                {creating ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: '#ffffff' }]}>作成</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
  },
  createButton: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  deckItem: {
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  deckHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  deckName: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '600',
  },
  deckDescription: {
    fontSize: 14,
    marginBottom: 12,
  },
  deckStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  statText: {
    fontSize: 14,
  },
  manaCurveContainer: {
    marginTop: 8,
  },
  manaCurveLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  manaCurve: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 80,
  },
  manaCurveBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  manaCurveCount: {
    fontSize: 10,
    marginBottom: 2,
  },
  manaCurveBarFill: {
    width: '80%',
    minHeight: 2,
    borderRadius: 2,
  },
  manaCurveCmc: {
    fontSize: 10,
    marginTop: 2,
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
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    width: '100%',
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  textArea: {
    height: 96,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
