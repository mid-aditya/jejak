import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../config/theme';
import { Card, SearchBar, Chip, Button, Badge } from '../../shared/components/ui';
import { useAppSelector } from '../../shared/store';
import type { RootState } from '../../shared/store';

interface Listing {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  condition: 'new' | 'like_new' | 'good' | 'fair';
  location: string;
  category: string;
  images: string[];
  seller: {
    id: string;
    name: string;
    avatar?: string;
    rating: number;
    verified: boolean;
    responseRate?: number;
  };
  rating: number;
  reviewCount: number;
  isFavorite: boolean;
  createdAt: string;
  description?: string;
  tags?: string[];
}

interface Category {
  id: string;
  label: string;
  icon: string;
  color: string;
  bg: string;
}

const CATEGORIES: Category[] = [
  { id: 'all', label: 'Semua', icon: 'apps', color: Colors.primary, bg: Colors.primaryFaded },
  { id: 'gear', label: 'Peralatan', icon: 'tent', color: Colors.primary, bg: Colors.primaryFaded },
  { id: 'backpack', label: 'Tas & Carrier', icon: 'backpack', color: Colors.info, bg: Colors.infoFaded },
  { id: 'footwear', label: 'Sepatu', icon: 'shoe-print', color: Colors.warning, bg: Colors.warningFaded },
  { id: 'apparel', label: 'Pakaian', icon: 'tshirt-crew', color: Colors.accent, bg: Colors.accentFaded },
  { id: 'electronics', label: 'Elektronik', icon: 'flashlight', color: Colors.danger, bg: Colors.dangerFaded },
  { id: 'food', label: 'Makanan', icon: 'silverware-fork-knife', color: Colors.success, bg: Colors.successFaded },
  { id: 'other', label: 'Lainnya', icon: 'package-variant', color: Colors.textSecondary, bg: Colors.muted },
];

const CONDITION_CONFIG = {
  new: { label: 'Baru', color: Colors.success, bg: Colors.successFaded, icon: 'tag' },
  like_new: { label: 'Seperti Baru', color: Colors.info, bg: Colors.infoFaded, icon: 'star' },
  good: { label: 'Bagus', color: Colors.warning, bg: Colors.warningFaded, icon: 'thumb-up' },
  fair: { label: 'Bekas', color: Colors.textSecondary, bg: Colors.muted, icon: 'recycle' },
};

const MOCK_LISTINGS: Listing[] = [
  {
    id: '1',
    title: 'Tenda Eiger Spider 2 Person',
    price: 450000,
    originalPrice: 650000,
    condition: 'good',
    location: 'Jakarta Selatan',
    category: 'gear',
    images: ['https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400'],
    seller: { id: 's1', name: 'Outdoor Shop ID', avatar: '', rating: 4.9, verified: true, responseRate: 98 },
    rating: 4.8,
    reviewCount: 124,
    isFavorite: false,
    createdAt: '2024-01-15',
    description: 'Tenda 2 orang ringan, cocok untuk gunung 2000-3000mdpl. Sudah 3x pakai, kondisi masih bagus, tidak bocor.',
    tags: ['2 orang', '3 musrim', 'ringan'],
  },
  {
    id: '2',
    title: 'Carrier Deuter Aircontact 65+10L',
    price: 850000,
    condition: 'like_new',
    location: 'Bandung',
    category: 'backpack',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400'],
    seller: { id: 's2', name: 'Adi Prasetyo', avatar: '', rating: 4.8, verified: true, responseRate: 95 },
    rating: 4.9,
    reviewCount: 89,
    isFavorite: true,
    createdAt: '2024-01-12',
    description: 'Carrier 65L + 10L extension. Sistem back VariQuick, sangat nyaman untuk trip panjang. Hanya dipakai 2x.',
    tags: ['65L', 'VariQuick', 'rain cover'],
  },
  {
    id: '3',
    title: 'Sepatu Pendakian Salomon X Ultra 4 GTX',
    price: 1200000,
    originalPrice: 1800000,
    condition: 'good',
    location: 'Surabaya',
    category: 'footwear',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'],
    seller: { id: 's3', name: 'Rina Wijaya', avatar: '', rating: 4.7, verified: false, responseRate: 87 },
    rating: 4.7,
    reviewCount: 56,
    isFavorite: false,
    createdAt: '2024-01-10',
    description: 'UK 42 (26.5cm). GORE-TEX, Contagrip outsole. Sudah 5x gunung, sole masih bagus. Ukuran agak kecil.',
    tags: ['GTX', 'UK 42', 'Contagrip'],
  },
  {
    id: '4',
    title: 'Sleeping Bag Comfort -10°C',
    price: 350000,
    condition: 'fair',
    location: 'Yogyakarta',
    category: 'gear',
    images: ['https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=400'],
    seller: { id: 's4', name: 'Mountain Gear', avatar: '', rating: 4.6, verified: true, responseRate: 92 },
    rating: 4.6,
    reviewCount: 203,
    isFavorite: false,
    createdAt: '2024-01-08',
    description: 'Synthetic fill, comfort -10°C, limit -18°C. Berat 1.8kg. Sudah lumayan lama tapi masih berfungsi.',
    tags: ['-10°C', 'synthetic', '1.8kg'],
  },
  {
    id: '5',
    title: 'Jaket Gunung The North Face Apex Flex GTX',
    price: 950000,
    originalPrice: 1500000,
    condition: 'good',
    location: 'Jakarta Pusat',
    category: 'apparel',
    images: ['https://images.unsplash.com/photo-1544923246-77307dd654cb?w=400'],
    seller: { id: 's5', name: 'Budi Santoso', avatar: '', rating: 4.5, verified: true, responseRate: 90 },
    rating: 4.5,
    reviewCount: 78,
    isFavorite: false,
    createdAt: '2024-01-05',
    description: 'Size L. GORE-TEX Paclite, stretch, breathable. Cocok gunung 3000mdpl+. Ada noda kecil di lengan kanan.',
    tags: ['GTX', 'Size L', 'Paclite'],
  },
  {
    id: '6',
    title: 'Headlamp Petzl Swift RL 900 Lumen',
    price: 650000,
    condition: 'new',
    location: 'Bandung',
    category: 'electronics',
    images: ['https://images.unsplash.com/photo-1526409255841-99594a0f0944?w=400'],
    seller: { id: 's6', name: 'Outdoor Shop ID', avatar: '', rating: 4.9, verified: true, responseRate: 98 },
    rating: 4.9,
    reviewCount: 45,
    isFavorite: false,
    createdAt: '2024-01-03',
    description: 'Baru, masih seal. Reactive lighting, 900 lumen, USB rechargeable. Garansi resmi 2 tahun.',
    tags: ['900 lm', 'USB-C', 'reactive'],
  },
  {
    id: '7',
    title: 'Kompor Portable Jetboil Flash',
    price: 780000,
    condition: 'like_new',
    location: 'Malang',
    category: 'gear',
    images: ['https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=400'],
    seller: { id: 's7', name: 'Hiker Store', avatar: '', rating: 4.8, verified: true, responseRate: 94 },
    rating: 4.8,
    reviewCount: 67,
    isFavorite: false,
    createdAt: '2024-01-01',
    description: 'Boil 1L air dalam 100 detik. Termasuk canister stand. Dipakai 1x trip Rinjani.',
    tags: ['100 detik', 'FluxRing', '1L'],
  },
  {
    id: '8',
    title: 'Trekking Poles Black Diamond Trail Pro',
    price: 550000,
    condition: 'good',
    location: 'Semarang',
    category: 'gear',
    images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'],
    seller: { id: 's8', name: 'Trail Runner', avatar: '', rating: 4.6, verified: false, responseRate: 85 },
    rating: 4.6,
    reviewCount: 34,
    isFavorite: true,
    createdAt: '2023-12-28',
    description: 'FlickLock Pro, foam grip, carbide tip. Panjang 62-140cm. Tip sudah agak aus tapi masih kuat.',
    tags: ['FlickLock', 'foam grip', 'carbide'],
  },
];

const CategoryChip: React.FC<{
  category: Category;
  active: boolean;
  onPress: () => void;
}> = ({ category, active, onPress }) => (
  <TouchableOpacity
    style={[
      styles.categoryChip,
      active && [styles.categoryChipActive, { backgroundColor: category.bg, borderColor: category.color }],
    ]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={styles.categoryChipContent}>
      <Icon name={category.icon} size={16} color={active ? category.color : Colors.textTertiary} />
      <Text
        style={[
          styles.categoryChipText,
          active && { color: category.color, fontWeight: '700' },
        ]}
      >
        {category.label}
      </Text>
    </View>
  </TouchableOpacity>
);

const ConditionBadge: React.FC<{ condition: keyof typeof CONDITION_CONFIG }> = ({ condition }) => {
  const config = CONDITION_CONFIG[condition];
  return (
    <View style={[styles.conditionBadge, { backgroundColor: config.bg }]}>
      <Icon name={config.icon} size={10} color={config.color} style={styles.badgeIcon} />
      <Text style={[styles.badgeText, { color: config.color }]}>{config.label}</Text>
    </View>
  );
};

const ListingCard: React.FC<{
  listing: Listing;
  onPress: () => void;
  onFavorite: (id: string) => void;
  onSellerPress: (sellerId: string) => void;
}> = ({ listing, onPress, onFavorite, onSellerPress }) => {
  const conditionConfig = CONDITION_CONFIG[listing.condition];
  const discount = listing.originalPrice
    ? Math.round(((listing.originalPrice - listing.price) / listing.originalPrice) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={styles.listingCard}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.listingImageWrapper}>
        <Image
          source={{ uri: listing.images[0] }}
          style={styles.listingImage}
          resizeMode="cover"
        />
        <View style={styles.imageBadges}>
          <ConditionBadge condition={listing.condition} />
          {discount > 0 && (
            <View style={[styles.discountBadge, { backgroundColor: Colors.danger }]}>
              <Text style={styles.discountText}>-{discount}%</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.favoriteBtn}
          onPress={(e) => { e.stopPropagation(); onFavorite(listing.id); }}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon
            name={listing.isFavorite ? 'heart' : 'heart-outline'}
            size={22}
            color={listing.isFavorite ? Colors.danger : Colors.textInverse}
            style={styles.favoriteIcon}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.listingBody}>
        <View style={styles.listingTopRow}>
          <Text style={styles.listingTitle} numberOfLines={2}>{listing.title}</Text>
          <View style={[styles.categoryTag, { backgroundColor: conditionConfig.bg }]}>
            <Icon name={conditionConfig.icon} size={10} color={conditionConfig.color} style={styles.tagIcon} />
            <Text style={[styles.categoryTagText, { color: conditionConfig.color }]}>{conditionConfig.label}</Text>
          </View>
        </View>

        {listing.tags && listing.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {listing.tags.slice(0, 3).map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.priceRow}>
          <Text style={styles.listingPrice}>Rp {listing.price.toLocaleString('id-ID')}</Text>
          {listing.originalPrice && (
            <Text style={styles.originalPrice}>Rp {listing.originalPrice.toLocaleString('id-ID')}</Text>
          )}
        </View>

        <View style={styles.listingMeta}>
          <View style={styles.metaItem}>
            <Icon name="map-marker" size={13} color={Colors.textTertiary} />
            <Text style={styles.metaText}>{listing.location}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="star" size={13} color={Colors.warning} />
            <Text style={styles.metaText}>{listing.rating}</Text>
            <Text style={styles.reviewCount}>({listing.reviewCount})</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.sellerRow}
          onPress={(e) => { e.stopPropagation(); onSellerPress(listing.seller.id); }}
          activeOpacity={0.7}
        >
          <View style={styles.sellerAvatar}>
            {listing.seller.avatar ? (
              <Image source={{ uri: listing.seller.avatar }} style={styles.sellerAvatarImage} />
            ) : (
              <Icon name="account-circle" size={28} color={Colors.textTertiary} />
            )}
            {listing.seller.verified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={12} color={Colors.primary} />
              </View>
            )}
          </View>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{listing.seller.name}</Text>
            {listing.seller.responseRate && (
              <View style={styles.sellerMeta}>
                <Icon name="reply" size={10} color={Colors.textTertiary} />
                <Text style={styles.sellerMetaText}>{listing.seller.responseRate}% respon</Text>
              </View>
            )}
          </View>
          <Icon name="chevron-right" size={18} color={Colors.textTertiary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const EmptyState: React.FC<{ onClearFilters: () => void }> = ({ onClearFilters }) => (
  <View style={styles.emptyState}>
    <Icon name="package-variant-closed" size={64} color={Colors.textTertiary} />
    <Text style={styles.emptyTitle}>Tidak Ada Barang Ditemukan</Text>
    <Text style={styles.emptySubtitle}>Coba ubah pencarian atau filter kategori</Text>
    <Button variant="outline" title="Reset Filter" onPress={onClearFilters} style={styles.emptyBtn} />
  </View>
);

const SellButton: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <TouchableOpacity style={styles.sellBtn} onPress={onPress} activeOpacity={0.9}>
    <View style={styles.sellBtnContent}>
      <Icon name="plus" size={22} color={Colors.textInverse} />
      <Text style={styles.sellBtnText}>Jual Barang</Text>
    </View>
    <Icon name="chevron-right" size={22} color={Colors.textInverse} />
  </TouchableOpacity>
);

const MarketplaceScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAppSelector((state: RootState) => state.auth.user);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const filteredListings = useMemo(() => {
    return MOCK_LISTINGS.filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.seller.name.toLowerCase().includes(search.toLowerCase()) ||
        item.tags?.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
      const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [search, selectedCategory]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const handleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSellerPress = useCallback((sellerId: string) => {
    navigation.navigate('SellerProfile', { sellerId });
  }, [navigation]);

  const handleListingPress = useCallback((listing: Listing) => {
    navigation.navigate('ListingDetail', { listing });
  }, [navigation]);

  const handleSellPress = useCallback(() => {
    navigation.navigate('CreateListing');
  }, [navigation]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setSelectedCategory('all');
  }, []);

  const categoryChips = useMemo(() =>
    CATEGORIES.map((cat) => (
      <CategoryChip
        key={cat.id}
        category={cat}
        active={selectedCategory === cat.id}
        onPress={() => setSelectedCategory(cat.id)}
      />
    )),
    [selectedCategory]
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Marketplace</Text>
          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => navigation.navigate('Filters')}
            activeOpacity={0.8}
          >
            <Icon name="filter-outline" size={24} color={Colors.text} />
            <View style={styles.filterBadge} />
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>Beli & jual peralatan pendakian bekas & baru</Text>
      </View>

      {/* Search Bar */}
      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Cari barang, penjual, merek, atau tag..."
        style={styles.searchBar}
      />

      {/* Categories */}
      <View style={styles.categorySection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipContainer}
          style={styles.chipScroll}
        >
          {categoryChips}
        </ScrollView>
      </View>

      {/* Results Count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {filteredListings.length} barang ditemukan
          {search && ` untuk "${search}"`}
        </Text>
      </View>

      {/* Listings Grid */}
      {filteredListings.length > 0 ? (
        <FlatList
          data={filteredListings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListingCard
              listing={item}
              onPress={() => handleListingPress(item)}
              onFavorite={handleFavorite}
              onSellerPress={handleSellerPress}
            />
          )}
          contentContainerStyle={styles.grid}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
        />
      ) : (
        <EmptyState onClearFilters={clearFilters} />
      )}

      {/* Sell Button */}
      <SellButton onPress={handleSellPress} />

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.screenPadding, paddingBottom: Spacing.xxxl, gap: Spacing.lg },

  // Header
  header: { gap: Spacing.xs },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...Typography.h3, color: Colors.text, fontWeight: '800' },
  subtitle: { ...Typography.body2, color: Colors.textSecondary },
  filterBtn: {
    position: 'relative',
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
  },

  // Search
  searchBar: { marginTop: Spacing.sm },

  // Categories
  categorySection: { marginTop: Spacing.xs },
  chipScroll: { flexGrow: 0, marginBottom: Spacing.sm },
  chipContainer: { gap: Spacing.sm, paddingRight: Spacing.md, paddingVertical: Spacing.xs },

  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  categoryChipActive: {
    borderWidth: 2,
  },
  categoryChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryChipText: {
    ...Typography.body2,
    fontWeight: '500',
  },

  // Results
  resultsRow: { paddingVertical: Spacing.xs },
  resultsText: { ...Typography.caption, color: Colors.textSecondary },

  // Grid
  grid: { gap: Spacing.md, paddingBottom: Spacing.md },
  columnWrapper: { justifyContent: 'space-between' },

  // Listing Card
  listingCard: {
    width: '48.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  listingImageWrapper: {
    position: 'relative',
    height: 160,
    backgroundColor: Colors.muted,
  },
  listingImage: { width: '100%', height: '100%' },
  imageBadges: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    right: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  conditionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  badgeIcon: { marginTop: 0.5 },
  badgeText: { ...Typography.caption, fontWeight: '700', fontSize: 10 },
  discountBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  discountText: { ...Typography.caption, color: Colors.textInverse, fontWeight: '800', fontSize: 10 },
  favoriteBtn: {
    position: 'absolute',
    bottom: Spacing.sm,
    right: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteIcon: {},

  listingBody: { padding: Spacing.md, gap: Spacing.sm },
  listingTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  listingTitle: { ...Typography.body1, color: Colors.text, fontWeight: '700', flex: 1, marginRight: Spacing.sm },
  categoryTag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: BorderRadius.round, flexShrink: 0 },
  tagIcon: { marginTop: 0.5 },
  categoryTagText: { ...Typography.caption, fontWeight: '700', fontSize: 10 },
  tagsRow: { flexDirection: 'row', gap: Spacing.xs, flexWrap: 'wrap' },
  tag: { backgroundColor: Colors.muted, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.sm },
  tagText: { ...Typography.caption, color: Colors.textSecondary, fontSize: 11 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm },
  listingPrice: { ...Typography.h4, color: Colors.primary, fontWeight: '800' },
  originalPrice: { ...Typography.body2, color: Colors.textTertiary, textDecorationLine: 'line-through' },
  listingMeta: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { ...Typography.caption, color: Colors.textSecondary },
  reviewCount: { ...Typography.caption, color: Colors.textTertiary },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs, paddingTop: Spacing.xs, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  sellerAvatar: { position: 'relative', width: 32, height: 32, flexShrink: 0 },
  sellerAvatarImage: { width: 32, height: 32, borderRadius: 16 },
  verifiedBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: Colors.surface, borderRadius: 6, padding: 1 },
  sellerInfo: { flex: 1, gap: 1, minWidth: 0 },
  sellerName: { ...Typography.caption, color: Colors.text, fontWeight: '600' },
  sellerMeta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  sellerMetaText: { ...Typography.caption, color: Colors.textTertiary, fontSize: 10 },

  // Empty State
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl, gap: Spacing.md },
  emptyTitle: { ...Typography.h4, color: Colors.text, fontWeight: '700' },
  emptySubtitle: { ...Typography.body2, color: Colors.textSecondary, textAlign: 'center', paddingHorizontal: Spacing.xl },
  emptyBtn: { marginTop: Spacing.md, width: 160 },

  // Sell Button
  sellBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
    marginTop: Spacing.md,
    ...Shadows.md,
  },
  sellBtnContent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  sellBtnText: { color: Colors.textInverse, fontWeight: '700', fontSize: 16 },

  bottomSpacer: { height: Spacing.xxxl },
});

export default MarketplaceScreen;