import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Search, Plus, Lock, Globe } from 'lucide-react-native';
import { useOria } from '@/lib/store';
import { BottomSheet } from '@/components/BottomSheet';
import { FeedbackOverlay } from '@/components/FeedbackOverlay';
import { Colors, Fonts, Radii, Shadows, Spacing } from '@/constants/theme';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { collections, createCollection } = useOria();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [createVisible, setCreateVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return collections;
    return collections.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category_label.toLowerCase().includes(q)
    );
  }, [collections, query]);

  const handleCreate = () => {
    if (!title.trim()) return;
    const created = createCollection(title, categoryLabel || 'Curated', isPublic);
    setTitle('');
    setCategoryLabel('');
    setCreateVisible(false);
    setFeedback(`"${created.title}" is ready for places.`);
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) + 6 }]}>
      {/* Minimal Editorial Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.headerIcon}
          onPress={() => setSearchOpen((prev) => !prev)}
          accessibilityLabel="Search collections"
        >
          <Search size={20} color={Colors.obsidian} strokeWidth={1.5} />
        </Pressable>

        <Text style={styles.headerTitle}>Saved</Text>

        <Pressable
          style={styles.headerIcon}
          onPress={() => setCreateVisible(true)}
          accessibilityLabel="Create list"
        >
          <Plus size={22} color={Colors.obsidian} strokeWidth={1.5} />
        </Pressable>
      </View>

      {searchOpen && (
        <View style={styles.searchWrap}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search your lists..."
            placeholderTextColor={Colors.tertiary}
            style={styles.searchInput}
            autoFocus
          />
        </View>
      )}

      <ScrollView
        contentContainerStyle={[styles.gridWrap, { paddingBottom: Math.max(insets.bottom, 20) + 96 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {filtered.map((col, idx) => (
            <Pressable
              key={col.id}
              style={styles.cardOuter}
              onPress={() => router.push(`/collection/${col.id}` as any)}
            >
              {/* Subtle stacked-card depth layer */}
              <View style={styles.stackBack} />
              <View style={[styles.card, idx % 3 === 0 && styles.cardWarm]}>
                <View style={styles.cardTop}>
                  <Text style={styles.categoryLabel}>{col.category_label.toUpperCase()}</Text>
                  {col.is_public ? (
                    <Globe size={13} color={Colors.secondary} strokeWidth={1.5} />
                  ) : (
                    <Lock size={13} color={Colors.secondary} strokeWidth={1.5} />
                  )}
                </View>

                <View style={styles.cardBottom}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {col.title}
                  </Text>
                  <Text style={styles.cardCount}>
                    {col.place_ids.length} {col.place_ids.length === 1 ? 'place' : 'places'}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Create List Bottom Sheet */}
      <BottomSheet visible={createVisible} onClose={() => setCreateVisible(false)}>
        <Text style={styles.sheetTitle}>Create list</Text>
        <Text style={styles.sheetSubtitle}>Organize your quiet favorites into a calm collection.</Text>

        <Text style={styles.inputLabel}>List name</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Rainy Day Cafés"
          placeholderTextColor={Colors.tertiary}
          style={styles.input}
        />

        <Text style={styles.inputLabel}>Theme</Text>
        <TextInput
          value={categoryLabel}
          onChangeText={setCategoryLabel}
          placeholder="e.g. Coffee & Reading"
          placeholderTextColor={Colors.tertiary}
          style={styles.input}
        />

        <View style={styles.visibilityRow}>
          <Pressable
            style={[styles.visPill, isPublic && styles.visPillActive]}
            onPress={() => setIsPublic(true)}
          >
            <Globe size={14} color={isPublic ? Colors.white : Colors.obsidian} strokeWidth={1.5} />
            <Text style={[styles.visText, isPublic && styles.visTextActive]}>Public</Text>
          </Pressable>
          <Pressable
            style={[styles.visPill, !isPublic && styles.visPillActive]}
            onPress={() => setIsPublic(false)}
          >
            <Lock size={14} color={!isPublic ? Colors.white : Colors.obsidian} strokeWidth={1.5} />
            <Text style={[styles.visText, !isPublic && styles.visTextActive]}>Private</Text>
          </Pressable>
        </View>

        <Pressable
          style={[styles.createBtn, !title.trim() && { opacity: 0.45 }]}
          disabled={!title.trim()}
          onPress={handleCreate}
        >
          <Text style={styles.createBtnText}>Create list</Text>
        </Pressable>
      </BottomSheet>

      <FeedbackOverlay
        visible={Boolean(feedback)}
        title="Created"
        subtitle={feedback ?? ''}
        onDone={() => setFeedback(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceContainer,
  },
  headerTitle: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    color: Colors.obsidian,
    letterSpacing: -0.4,
  },
  searchWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  searchInput: {
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 18,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.obsidian,
  },
  gridWrap: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  cardOuter: {
    width: '47.8%',
    position: 'relative',
    marginTop: 6,
  },
  stackBack: {
    position: 'absolute',
    top: -6,
    left: 10,
    right: 10,
    height: 20,
    borderTopLeftRadius: Radii.md,
    borderTopRightRadius: Radii.md,
    backgroundColor: Colors.surfaceContainer,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  card: {
    height: 176,
    borderRadius: Radii.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    justifyContent: 'space-between',
    ...Shadows.soft,
  },
  cardWarm: {
    backgroundColor: '#FAF6F0',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.9,
    color: Colors.secondary,
  },
  cardBottom: {
    gap: 4,
  },
  cardTitle: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: Colors.obsidian,
  },
  cardCount: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    color: Colors.secondary,
  },
  sheetTitle: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    color: Colors.obsidian,
    marginBottom: 4,
  },
  sheetSubtitle: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.secondary,
    marginBottom: Spacing.xl,
  },
  inputLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.secondary,
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderRadius: Radii.md,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    fontFamily: Fonts.sans,
    fontSize: 15,
    color: Colors.obsidian,
    marginBottom: Spacing.lg,
  },
  visibilityRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Spacing.xl,
  },
  visPill: {
    flex: 1,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  visPillActive: {
    backgroundColor: Colors.obsidian,
    borderColor: Colors.obsidian,
  },
  visText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 13,
    color: Colors.obsidian,
  },
  visTextActive: {
    color: Colors.white,
  },
  createBtn: {
    height: 52,
    borderRadius: Radii.pill,
    backgroundColor: Colors.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 15,
    color: Colors.white,
  },
});
