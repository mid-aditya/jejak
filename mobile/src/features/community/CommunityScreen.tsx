import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../config/theme';
import { Card, SearchBar } from '../../shared/components/ui';

const CommunityScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [search, setSearch] = React.useState('');
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Komunitas</Text>
        <Text style={styles.subtitle}>Berbagi pengalaman, temukan teman pendakian</Text>
      </View>

      <SearchBar value={search} onChangeText={setSearch} placeholder="Cari diskusi, tim, atau topik..." style={styles.searchBar} />

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kategori</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipContainer}>
          {['Semua', 'Tanya Jawab', 'Trip Report', 'Tips & Trik', 'Event', 'Jual Beli'].map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, cat === 'Semua' && styles.chipActive]}
              activeOpacity={0.7}
            >
              <Text style={[styles.chipText, cat === 'Semua' && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Discussions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Diskusi Terbaru</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>Lihat semua</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.list}>
          {[
            { id: 1, author: 'Budi Santoso', avatar: null, time: '2 jam lalu', title: 'Rekomendasi rute Gunung Rinjani 3D2N untuk pemula?', replies: 12, likes: 24, category: 'Tanya Jawab' },
            { id: 2, author: 'Siti Rahma', avatar: null, time: '5 jam lalu', title: 'Trip Report: Gunung Semeru via Ranu Kumbolo - Sunrise terbaik!', replies: 8, likes: 45, category: 'Trip Report' },
            { id: 3, author: 'Ahmad Fauzi', avatar: null, time: '1 hari lalu', title: 'Tips hemat budget pendakian Gunung Gede', replies: 15, likes: 31, category: 'Tips & Trik' },
          ].map(item => (
            <TouchableOpacity key={item.id} style={styles.discussionCard} activeOpacity={0.85} onPress={() => navigation.navigate('ThreadDetail', { thread: item })}>
              <View style={styles.discussionHeader}>
                <View style={styles.authorInfo}>
                  <Icon name="account-circle" size={36} color={Colors.primary} />
                  <View style={styles.authorText}>
                    <Text style={styles.authorName}>{item.author}</Text>
                    <Text style={styles.authorTime}>{item.time}</Text>
                  </View>
                </View>
                <View style={[styles.categoryBadge, { backgroundColor: Colors.primaryFaded }]}>
                  <Text style={styles.categoryText}>{item.category}</Text>
                </View>
              </View>
              <Text style={styles.discussionTitle}>{item.title}</Text>
              <View style={styles.discussionMeta}>
                <View style={styles.metaItem}>
                  <Icon name="comment" size={14} color={Colors.textTertiary} />
                  <Text style={styles.metaText}>{item.replies}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Icon name="thumb-up" size={14} color={Colors.textTertiary} />
                  <Text style={styles.metaText}>{item.likes}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Create Post */}
      <TouchableOpacity style={styles.createBtn} onPress={() => navigation.navigate('CreateThread')} activeOpacity={0.85}>
        <Icon name="plus" size={20} color={Colors.textInverse} />
        <Text style={styles.createBtnText}>Buat Diskusi Baru</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.screenPadding, paddingBottom: Spacing.xxl, gap: Spacing.lg },
  header: { gap: 4 },
  title: { ...Typography.h3, color: Colors.text, fontWeight: '800' },
  subtitle: { ...Typography.body2, color: Colors.textSecondary },
  searchBar: { marginTop: Spacing.sm },
  section: { gap: Spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { ...Typography.subtitle1, color: Colors.text, fontWeight: '700' },
  seeAll: { ...Typography.body2, color: Colors.primary, fontWeight: '600' },
  chipContainer: { gap: Spacing.sm, paddingVertical: Spacing.xs },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.round, backgroundColor: Colors.muted, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { ...Typography.body2, color: Colors.text, fontWeight: '500' },
  chipTextActive: { color: Colors.textInverse, fontWeight: '700' },
  list: { gap: Spacing.md },
  discussionCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, ...Shadows.sm },
  discussionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  authorInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  authorText: { gap: 2 },
  authorName: { ...Typography.body2, color: Colors.text, fontWeight: '600' },
  authorTime: { ...Typography.caption, color: Colors.textTertiary },
  categoryBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.round },
  categoryText: { ...Typography.caption, color: Colors.primary, fontWeight: '600' },
  discussionTitle: { ...Typography.subtitle2, color: Colors.text, fontWeight: '700', marginBottom: Spacing.sm },
  discussionMeta: { flexDirection: 'row', gap: Spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { ...Typography.caption, color: Colors.textSecondary },
  createBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, marginTop: Spacing.md, ...Shadows.md },
  createBtnText: { color: Colors.textInverse, fontWeight: '700', fontSize: 16 },
});

export default CommunityScreen;