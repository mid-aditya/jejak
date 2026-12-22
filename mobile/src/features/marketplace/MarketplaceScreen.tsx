import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Share,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiClient } from '../../shared/services/api-client';
import { useAppSelector } from '../../shared/store';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, FontStyle, Spacing, Typography } from '../../config/theme';
import {
  Badge,
  BadgeVariant,
  BottomSheetModal,
  Button,
  Card,
  Chip,
  EmptyState,
  Input,
  SearchBar,
} from '../../shared/components/ui';
import ErrorMessage from '../../shared/components/ErrorMessage';
import { formatCurrency } from '../../shared/utils/formatters';
import type { MainTabScreenProps } from '../../navigation/types';

type Props = MainTabScreenProps<'Marketplace'>;

type Condition = 'new' | 'like_new' | 'good' | 'fair';
type SortMode = 'newest' | 'price_asc' | 'price_desc';

interface Listing {
  id: string;
  title: string;
  price: number;
  condition: Condition;
  category: string;
  location: string;
  description?: string;
  imageUri?: string;
  sellerName?: string;
  createdAt: string;
  localOnly?: boolean;
}

const CATEGORIES = [
  { id: 'all', label: 'Semua', icon: 'apps' },
  { id: 'gear', label: 'Tenda & Tidur', icon: 'tent' },
  { id: 'backpack', label: 'Carrier', icon: 'bag-personal-outline' },
  { id: 'footwear', label: 'Sepatu', icon: 'shoe-sneaker' },
  { id: 'apparel', label: 'Pakaian', icon: 'tshirt-crew-outline' },
  { id: 'electronics', label: 'Penerangan', icon: 'flashlight' },
  { id: 'cooking', label: 'Masak', icon: 'silverware-fork-knife' },
  { id: 'other', label: 'Lainnya', icon: 'package-variant-closed' },
];

const CONDITION_META: Record<Condition, { label: string; variant: BadgeVariant }> = {
  new: { label: 'Baru', variant: 'success' },
  like_new: { label: 'Seperti baru', variant: 'info' },
  good: { label: 'Baik', variant: 'primary' },
  fair: { label: 'Layak pakai', variant: 'secondary' },
};

const normalizeCondition = (val: any): Condition => {
  if (val === 'new' || val === 'like_new' || val === 'good' || val === 'fair') {
    return val;
  }
  return 'good';
};

const normalizeListing = (raw: any, idx: number): Listing => ({
  id: String(raw?.id ?? `item-${idx}`),
  title: String(raw?.title ?? 'Tanpa nama'),
  price: Number(raw?.price ?? 0) || 0,
  condition: normalizeCondition(raw?.condition),
  category: String(raw?.categoryId ?? raw?.category?.slug ?? raw?.category ?? 'other'),
  location: String(raw?.location ?? 'Indonesia'),
  description: raw?.description ? String(raw.description) : undefined,
  imageUri:
    Array.isArray(raw?.images) && typeof raw.images[0] === 'string' && raw.images[0]
      ? raw.images[0]
      : undefined,
  sellerName: raw?.seller?.fullName ?? raw?.sellerName ?? undefined,
  createdAt: String(raw?.createdAt ?? new Date().toISOString()),
});

const MarketplaceScreen: React.FC<Props> = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numColumns = width >= 640 ? 2 : 1;
  const user = useAppSelector((s) => s.auth.user);

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState<Condition | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const [filterOpen, setFilterOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<Listing | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftPrice, setDraftPrice] = useState('');
  const [draftLocation, setDraftLocation] = useState('');
  const [draftCategory, setDraftCategory] = useState('gear');
  const [draftCondition, setDraftCondition] = useState<Condition>('good');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftError, setDraftError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadListings = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/marketplace', { timeout: 3500 });
      const rawList = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
          ? res.data.data
          : [];
      const remote = rawList.map(normalizeListing);
      setListings((prev) => {
        const local = prev.filter((item) => item.localOnly);
        return [...local, ...remote];
      });
    } catch {
      setError('Tidak dapat terhubung ke server marketplace.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadListings(false);
  }, [loadListings]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedCondition !== 'all' && item.condition !== selectedCondition) return false;
      if (favoritesOnly && !favorites.has(item.id)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.description ?? '').toLowerCase().includes(q)
      );
    });
    if (sortMode === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [listings, search, selectedCategory, selectedCondition, favoritesOnly, favorites, sortMode]);

  const hasActiveFilter =
    selectedCondition !== 'all' || sortMode !== 'newest' || favoritesOnly;
  const isFiltered =
    hasActiveFilter || search.trim().length > 0 || selectedCategory !== 'all';

  const clearFilters = useCallback(() => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedCondition('all');
    setSortMode('newest');
    setFavoritesOnly(false);
  }, []);

  const handleCreate = useCallback(async () => {
    if (draftTitle.trim().length < 3) {
      setDraftError('Nama barang minimal 3 karakter.');
      return;
    }
    const priceNum = Number(draftPrice.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setDraftError('Masukkan harga yang valid.');
      return;
    }
    if (!draftLocation.trim()) {
      setDraftError('Masukkan kota atau lokasi barang.');
      return;
    }
    setDraftError('');
    setSubmitting(true);

    const payload = {
      sellerId: user?.id || 'dev-user',
      title: draftTitle.trim(),
      price: priceNum,
      condition: draftCondition,
      categoryId: draftCategory,
      location: draftLocation.trim(),
      description: draftDesc.trim() || undefined,
    };

    try {
      const res = await apiClient.post('/marketplace', payload, { timeout: 4000 });
      if (res.data?.id) {
        setListings((prev) => [normalizeListing(res.data, 0), ...prev]);
      } else {
        throw new Error('queued');
      }
    } catch {
      const localItem: Listing = {
        id: `local-${Date.now()}`,
        title: payload.title,
        price: payload.price,
        condition: draftCondition,
        category: draftCategory,
        location: payload.location,
        description: payload.description,
        sellerName: user?.fullName || 'Anda',
        createdAt: new Date().toISOString(),
        localOnly: true,
      };
      setListings((prev) => [localItem, ...prev]);
      Alert.alert(
        'Tersimpan lokal',
        'Server marketplace belum terhubung. Iklan Anda disimpan sementara di perangkat ini.',
      );
    } finally {
      setSubmitting(false);
      setDraftTitle('');
      setDraftPrice('');
      setDraftLocation('');
      setDraftDesc('');
      setCreateOpen(false);
    }
  }, [
    draftTitle,
    draftPrice,
    draftLocation,
    draftCategory,
    draftCondition,
    draftDesc,
    user?.id,
    user?.fullName,
  ]);

  const handleShareItem = async (item: Listing) => {
    try {
      await Share.share({
        title: item.title,
        message: `${item.title} (${CONDITION_META[item.condition].label}) - ${formatCurrency(item.price)} di ${item.location}. Dilihat di Jejak.`,
      });
    } catch {
      // Dismissed.
    }
  };

  const renderItem = ({ item }: { item: Listing }) => {
    const cond = CONDITION_META[item.condition];
    const isFav = favorites.has(item.id);
    const catIcon =
      CATEGORIES.find((c) => c.id === item.category)?.icon ?? 'package-variant-closed';

    if (numColumns > 1) {
      return (
        <Card
          padded={false}
          style={styles.gridCard}
          onPress={() => setDetailItem(item)}
        >
          <View style={[styles.gridThumb, { backgroundColor: colors.muted }]}>
            {item.imageUri ? (
              <Image
                source={{ uri: item.imageUri }}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
            ) : (
              <Icon name={catIcon} size={32} color={colors.textTertiary} />
            )}
            <TouchableOpacity
              style={[styles.favOverlay, { backgroundColor: colors.surface }]}
              onPress={() => toggleFavorite(item.id)}
              accessibilityRole="button"
              accessibilityLabel={isFav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            >
              <Icon
                name={isFav ? 'heart' : 'heart-outline'}
                size={19}
                color={isFav ? colors.sos : colors.text}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.gridBody}>
            <View style={styles.badgeRow}>
              <Badge variant={cond.variant}>{cond.label}</Badge>
              {item.localOnly ? <Badge variant="warning">Lokal</Badge> : null}
            </View>
            <Text style={[Typography.subtitle2, { color: colors.text }]} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={[styles.priceText, { color: colors.primary }]}>
              {formatCurrency(item.price)}
            </Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.location}
            </Text>
          </View>
        </Card>
      );
    }

    return (
      <Card
        padded={false}
        style={styles.rowCard}
        onPress={() => setDetailItem(item)}
      >
        <View style={[styles.rowThumb, { backgroundColor: colors.muted }]}>
          {item.imageUri ? (
            <Image
              source={{ uri: item.imageUri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          ) : (
            <Icon name={catIcon} size={28} color={colors.textTertiary} />
          )}
        </View>
        <View style={styles.rowBody}>
          <View style={styles.rowTop}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[Typography.subtitle1, { color: colors.text }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={[styles.priceText, { color: colors.primary, marginTop: 2 }]}>
                {formatCurrency(item.price)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => toggleFavorite(item.id)}
              style={styles.favBtn}
              accessibilityRole="button"
              accessibilityLabel={isFav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            >
              <Icon
                name={isFav ? 'heart' : 'heart-outline'}
                size={21}
                color={isFav ? colors.sos : colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.rowMeta}>
            <Badge variant={cond.variant}>{cond.label}</Badge>
            {item.localOnly ? <Badge variant="warning">Lokal</Badge> : null}
            <View style={styles.locWrap}>
              <Icon name="map-marker-outline" size={14} color={colors.textSecondary} />
              <Text
                style={[Typography.caption, { color: colors.textSecondary, flexShrink: 1 }]}
                numberOfLines={1}
              >
                {item.location}
              </Text>
            </View>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + Spacing.ms,
            backgroundColor: colors.surface,
            borderBottomColor: colors.borderLight,
          },
        ]}
      >
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={[Typography.h3, { color: colors.text }]}>Jual Beli</Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Pasar perlengkapan pendakian baru dan bekas
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[
                styles.filterBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: hasActiveFilter ? colors.primary : colors.borderStrong,
                },
              ]}
              onPress={() => setFilterOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Filter dan urutkan barang"
            >
              <Icon name="tune-variant" size={20} color={colors.text} />
              {hasActiveFilter ? (
                <View style={[styles.filterDot, { backgroundColor: colors.accent }]} />
              ) : null}
            </TouchableOpacity>
            <Button
              title="Jual"
              icon="plus"
              size="sm"
              onPress={() => setCreateOpen(true)}
            />
          </View>
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Cari tenda, carrier, sepatu, lokasi..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((cat) => (
            <Chip
              key={cat.id}
              label={cat.label}
              icon={cat.icon}
              active={selectedCategory === cat.id}
              onPress={() => setSelectedCategory(cat.id)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        key={`market-${numColumns}`}
        data={filteredListings}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={numColumns > 1 ? styles.columnWrap : undefined}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadListings(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.listHeaderWrap}>
            {error ? (
              <ErrorMessage
                message={error}
                variant={listings.length > 0 ? 'inline' : 'card'}
                onRetry={() => loadListings(false)}
              />
            ) : null}
            {listings.length > 0 ? (
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                {filteredListings.length} barang ditampilkan
                {search.trim() ? ` untuk "${search.trim()}"` : ''}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <Card style={styles.loadingCard}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text
                style={[
                  Typography.body2,
                  { color: colors.textSecondary, marginLeft: Spacing.sm },
                ]}
              >
                Memuat daftar perlengkapan...
              </Text>
            </Card>
          ) : isFiltered ? (
            <EmptyState
              icon="package-variant-closed"
              title="Barang tidak ditemukan"
              message="Ubah kata kunci pencarian atau reset filter aktif."
              actionLabel="Reset filter"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState
              icon="storefront-outline"
              title="Belum ada perlengkapan dijual"
              message={
                error
                  ? 'Daftar akan muncul otomatis saat server marketplace aktif. Anda tetap bisa membuat draf iklan.'
                  : 'Jadilah yang pertama menawarkan perlengkapan pendakian Anda.'
              }
              actionLabel="Pasang iklan"
              onAction={() => setCreateOpen(true)}
            />
          )
        }
      />

      {/* Filter Sheet */}
      <BottomSheetModal
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter & urutan"
        footer={
          <View style={styles.footerRow}>
            <Button
              title="Reset"
              variant="outline"
              onPress={() => {
                setSelectedCondition('all');
                setSortMode('newest');
                setFavoritesOnly(false);
              }}
            />
            <Button
              title="Terapkan"
              onPress={() => setFilterOpen(false)}
              style={{ flex: 1 }}
            />
          </View>
        }
      >
        <View style={styles.formStack}>
          <View style={styles.fieldGroup}>
            <Text style={[Typography.label, { color: colors.text }]}>Kondisi</Text>
            <View style={styles.wrapChips}>
              <Chip
                label="Semua"
                active={selectedCondition === 'all'}
                onPress={() => setSelectedCondition('all')}
              />
              {(Object.keys(CONDITION_META) as Condition[]).map((c) => (
                <Chip
                  key={c}
                  label={CONDITION_META[c].label}
                  active={selectedCondition === c}
                  onPress={() => setSelectedCondition(c)}
                />
              ))}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[Typography.label, { color: colors.text }]}>Urutkan</Text>
            <View style={styles.wrapChips}>
              {[
                { id: 'newest' as const, label: 'Terbaru' },
                { id: 'price_asc' as const, label: 'Harga terendah' },
                { id: 'price_desc' as const, label: 'Harga tertinggi' },
              ].map((s) => (
                <Chip
                  key={s.id}
                  label={s.label}
                  active={sortMode === s.id}
                  onPress={() => setSortMode(s.id)}
                />
              ))}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Chip
              label="Tampilkan hanya favorit"
              icon={favoritesOnly ? 'heart' : 'heart-outline'}
              active={favoritesOnly}
              onPress={() => setFavoritesOnly((v) => !v)}
            />
          </View>
        </View>
      </BottomSheetModal>

      {/* Listing Detail Sheet */}
      <BottomSheetModal
        visible={detailItem !== null}
        onClose={() => setDetailItem(null)}
        title="Detail perlengkapan"
        footer={
          detailItem ? (
            <View style={styles.footerRow}>
              <Button
                title="Bagikan"
                variant="outline"
                icon="share-variant-outline"
                onPress={() => handleShareItem(detailItem)}
              />
              {/* TODO: Connect direct seller chat/escrow route */}
              <Button
                title="Hubungi (Segera hadir)"
                disabled
                style={{ flex: 1 }}
              />
            </View>
          ) : null
        }
      >
        {detailItem ? (
          <View style={styles.formStack}>
            <View
              style={[
                styles.detailImageBox,
                { backgroundColor: colors.muted, borderColor: colors.borderLight },
              ]}
            >
              {detailItem.imageUri ? (
                <Image
                  source={{ uri: detailItem.imageUri }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
              ) : (
                <Icon
                  name={
                    CATEGORIES.find((c) => c.id === detailItem.category)?.icon ??
                    'package-variant-closed'
                  }
                  size={44}
                  color={colors.textTertiary}
                />
              )}
            </View>
            <View style={styles.badgeRow}>
              <Badge variant={CONDITION_META[detailItem.condition].variant}>
                {CONDITION_META[detailItem.condition].label}
              </Badge>
              {detailItem.localOnly ? <Badge variant="warning">Lokal</Badge> : null}
            </View>
            <Text style={[Typography.h3, { color: colors.text }]}>
              {detailItem.title}
            </Text>
            <Text style={[styles.detailPrice, { color: colors.primary }]}>
              {formatCurrency(detailItem.price)}
            </Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Lokasi: {detailItem.location}
              {detailItem.sellerName ? ` · Penjual: ${detailItem.sellerName}` : ''}
            </Text>
            {detailItem.description ? (
              <Text style={[Typography.body2, { color: colors.text, marginTop: 4 }]}>
                {detailItem.description}
              </Text>
            ) : null}
          </View>
        ) : null}
      </BottomSheetModal>

      {/* Create Listing Sheet */}
      <BottomSheetModal
        visible={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setDraftError('');
        }}
        title="Pasang iklan gear"
        footer={
          <Button
            title="Simpan iklan"
            icon="check"
            size="lg"
            fullWidth
            loading={submitting}
            onPress={handleCreate}
          />
        }
      >
        <View style={styles.formStack}>
          <Input
            label="Nama perlengkapan"
            placeholder="Contoh: Tenda dome 2 orang"
            value={draftTitle}
            onChangeText={setDraftTitle}
          />
          <View style={styles.fieldGroup}>
            <Text style={[Typography.label, { color: colors.text }]}>Kategori</Text>
            <View style={styles.wrapChips}>
              {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                <Chip
                  key={cat.id}
                  label={cat.label}
                  active={draftCategory === cat.id}
                  onPress={() => setDraftCategory(cat.id)}
                />
              ))}
            </View>
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[Typography.label, { color: colors.text }]}>Kondisi</Text>
            <View style={styles.wrapChips}>
              {(Object.keys(CONDITION_META) as Condition[]).map((c) => (
                <Chip
                  key={c}
                  label={CONDITION_META[c].label}
                  active={draftCondition === c}
                  onPress={() => setDraftCondition(c)}
                />
              ))}
            </View>
          </View>
          <Input
            label="Harga (Rp)"
            placeholder="Contoh: 450000"
            keyboardType="number-pad"
            value={draftPrice}
            onChangeText={setDraftPrice}
          />
          <Input
            label="Lokasi"
            placeholder="Contoh: Bandung"
            value={draftLocation}
            onChangeText={setDraftLocation}
          />
          <Input
            label="Deskripsi (opsional)"
            placeholder="Jelaskan pemakaian, ukuran, dan kelengkapan..."
            multiline
            value={draftDesc}
            onChangeText={setDraftDesc}
          />
          {draftError ? (
            <ErrorMessage message={draftError} variant="inline" />
          ) : null}
        </View>
      </BottomSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.ms,
    borderBottomWidth: 1,
    gap: Spacing.ms,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  chipRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  listContent: {
    padding: Spacing.screenPadding,
    paddingBottom: Spacing.xxl,
    gap: Spacing.ms,
    flexGrow: 1,
  },
  listHeaderWrap: {
    gap: Spacing.sm,
  },
  columnWrap: {
    gap: Spacing.ms,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  rowCard: {
    flexDirection: 'row',
    padding: Spacing.ms,
    gap: Spacing.ms,
    alignItems: 'stretch',
  },
  rowThumb: {
    width: 92,
    height: 92,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
  },
  favBtn: {
    width: 40,
    height: 40,
    marginTop: -6,
    marginRight: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  locWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flexShrink: 1,
  },
  priceText: {
    ...FontStyle.bold,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  gridCard: {
    flex: 1,
    maxWidth: '50%',
    overflow: 'hidden',
  },
  gridThumb: {
    aspectRatio: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  favOverlay: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 34,
    height: 34,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridBody: {
    padding: Spacing.ms,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  formStack: {
    gap: Spacing.md,
  },
  fieldGroup: {
    gap: Spacing.sm,
  },
  wrapChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  detailImageBox: {
    height: 180,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailPrice: {
    ...FontStyle.extraBold,
    fontSize: 22,
    lineHeight: 28,
    fontVariant: ['tabular-nums'],
  },
});

export default MarketplaceScreen;
