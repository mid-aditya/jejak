import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../config/theme';
import { Card, SearchBar, Chip } from '../../shared/components/ui';

interface Listing {
  id: number;
  title: string;
  price: number;
  condition: string;
  location: string;
  category: string;
  image: string;
  seller: string;
  rating: number;
}

const MOCK_LISTINGS: Listing[] = [
  { id: 1, title: 'Tenda Eiger 2 Person', price: 450000, condition: 'Bagus', location: 'Jakarta', category: 'Peralatan', image: 'tent', seller: 'Outdoor Shop', rating: 4.8 },
  { id: 2, title: 'Carrier Deuter 65L', price: 850000, condition: 'Seperti Baru', location: 'Bandung', category: 'Tas', image: 'backpack', seller: 'Adi Prasetyo', rating: 4.9 },
  { id: 3, title: 'Sepatu Pendakian Salomon X Ultra', price: 1200000, condition: 'Bekas', location: 'Surabaya', category: 'Sepatu', image: 'shoe', seller: 'Rina Wijaya', rating: 4.7 },
  { id: 4, title: 'Sleeping Bag -10°C', price: 350000, condition: 'Bagus', location: 'Yogyakarta', category: 'Peralatan', image: 'sleeping-bag', seller: 'Mountain Gear', rating: 4.6 },
  { id: 5, title: 'Jaket Gunung The North Face', price: 950000, condition: 'Sedikit Aus', location: 'Jakarta', category: 'Pakaian', image: 'jacket', seller: 'Budi Santoso', rating: 4.5 },
  { id: 6, title: 'Headlamp Petzl Actik Core', price: 650000, condition: 'Baru', location: 'Bandung', category: 'Elektronik', image: 'headlamp', seller: 'Outdoor Shop', rating: 4.9 },
];

const CATEGORIES = ['Semua', 'Peralatan', 'Tas', 'Sepatu', 'Pakaian', 'Elektronik', 'Makanan', 'Lainnya'];

const MarketplaceScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const filteredListings = MOCK_LISTINGS.filter(item => {
    const matchSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.seller.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Marketplace</Text>
        <Text style={styles.subtitle}>Beli & jual peralatan pendakian bekas & baru</Text>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Cari barang, penjual, atau lokasi..."
        style={styles.searchBar}
      />

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipContainer} style={styles.chipScroll}>
        {CATEGORIES.map(cat => (
          <Chip
            key={cat}
            label={cat}
            active={selectedCategory === cat}
            onPress={() => setSelectedCategory(cat)}
          />
        ))}
      </ScrollView>

      {/* Listings Grid */}
      <View style={styles.grid}>
        {filteredListings.map(item => (
          <TouchableOpacity
            key={item.id}
            style={styles.listingCard}
            onPress={() => navigation.navigate('GearDetail', { item })}
            activeOpacity={0.85}
          >
            <View style={styles.listingImage}>
              <Icon name={getCategoryIcon(item.category)} size={48} color="rgba(255,255,255,0.9)" />
              <View style={styles.conditionBadge}>
                <Text style={styles.conditionText}>{item.condition}</Text>
              </View>
            </View>
            <View style={styles.listingBody}>
              <View style={styles.listingTopRow}>
                <Text style={styles.listingTitle}>{item.title}</Text>
                <View style={[styles.categoryTag, { backgroundColor: getCategoryColor(item.category) }]}>
                  <Text style={styles.categoryTagText}>{item.category}</Text>
                </View>
              </View>
              <Text style={styles.listingPrice}>Rp {item.price.toLocaleString('id-ID')}</Text>
              <View style={styles.listingMeta}>
                <View style={styles.metaItem}>
                  <Icon name="map-marker" size={12} color={Colors.textTertiary} />
                  <Text style={styles.metaText}>{item.location}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Icon name="star" size={12} color={Colors.warning} />
                  <Text style={styles.metaText}>{item.rating}</Text>
                </View>
              </View>
              <Text style={styles.sellerName}>{item.seller}</Text>
            </View>
          </TouchableOpacity>
        ))}
        {filteredListings.length === 0 && (
          <View style={styles.emptyState}>
            <Icon name="package-variant-closed" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>Tidak ada barang ditemukan</Text>
            <Text style={styles.emptySubText}>Coba ubah pencarian atau filter kategori</Text>
          </View>
        )}
      </View>

      {/* Sell Button */}
      <TouchableOpacity style={styles.sellBtn} onPress={() => navigation.navigate('CreateListing')} activeOpacity={0.85}>
        <Icon name="plus" size={20} color={Colors.textInverse} />
        <Text style={styles.sellBtnText}>Jual Barang</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Peralatan': return 'tent';
    case 'Tas': return 'backpack';
    case 'Sepatu': return 'shoe-print';
    case 'Pakaian': return 'tshirt-crew';
    case 'Elektronik': return 'flashlight';
    case 'Makanan': return 'silverware-fork-knife';
    default: return 'package-variant';
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Peralatan': return Colors.primary;
    case 'Tas': return Colors.info;
    case 'Sepatu': return Colors.warning;
    case 'Pakaian': return Colors.accent;
    case 'Elektronik': return Colors.danger;
    case 'Makanan': return Colors.success;
    default: return Colors.textSecondary;
  }
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.screenPadding, paddingBottom: Spacing.xxl, gap: Spacing.lg },
  header: { gap: 4 },
  title: { ...Typography.h3, color: Colors.text, fontWeight: '800' },
  subtitle: { ...Typography.body2, color: Colors.textSecondary },
  searchBar: { marginTop: Spacing.sm },
  chipScroll: { flexGrow: 0, marginBottom: Spacing.sm },
  chipContainer: { gap: Spacing.sm, paddingRight: Spacing.md, paddingVertical: Spacing.xs },
  grid: { gap: Spacing.md },
  listingCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', ...Shadows.sm },
  listingImage: { height: 160, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  conditionBadge: { position: 'absolute', top: Spacing.sm, right: Spacing.sm, backgroundColor: Colors.surface, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.round, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  conditionText: { ...Typography.caption, color: Colors.text, fontWeight: '600', fontSize: 11 },
  listingBody: { padding: Spacing.md, gap: Spacing.xs },
  listingTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  listingTitle: { ...Typography.body1, color: Colors.text, fontWeight: '700', flex: 1, marginRight: Spacing.sm },
  categoryTag: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.round, flexShrink: 0 },
  categoryTagText: { ...Typography.caption, color: Colors.textInverse, fontWeight: '600', fontSize: 11 },
  listingPrice: { ...Typography.h4, color: Colors.primary, fontWeight: '800' },
  listingMeta: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { ...Typography.caption, color: Colors.textSecondary },
  sellerName: { ...Typography.caption, color: Colors.textTertiary, marginTop: Spacing.xs },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxl, gap: Spacing.md },
  emptyText: { ...Typography.subtitle2, color: Colors.text, fontWeight: '600' },
  emptySubText: { ...Typography.caption, color: Colors.textSecondary },
  sellBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, marginTop: Spacing.md, ...Shadows.md },
  sellBtnText: { color: Colors.textInverse, fontWeight: '700', fontSize: 16 },
});

export default MarketplaceScreen;