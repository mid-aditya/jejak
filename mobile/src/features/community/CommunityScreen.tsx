import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiClient } from '../../shared/services/api-client';
import { useAppSelector } from '../../shared/store';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import {
  Avatar,
  Badge,
  BottomSheetModal,
  Button,
  Card,
  Chip,
  EmptyState,
  Input,
  SearchBar,
} from '../../shared/components/ui';
import ErrorMessage from '../../shared/components/ErrorMessage';
import { formatTimeAgo } from '../../shared/utils/formatters';
import type { MainTabScreenProps } from '../../navigation/types';

type Props = MainTabScreenProps<'Community'>;

interface ThreadReply {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  localOnly?: boolean;
}

interface Thread {
  id: string;
  title: string;
  content: string;
  category: string;
  authorName: string;
  createdAt: string;
  replyCount: number;
  localOnly?: boolean;
}

const CATEGORIES = [
  'Semua',
  'Info Jalur',
  'Trip Report',
  'Tanya Jawab',
  'Peralatan',
  'Keamanan',
];

const normalizeThread = (raw: any, index: number): Thread => ({
  id: String(raw?.id ?? `thread-${index}`),
  title: String(raw?.title ?? 'Tanpa judul'),
  content: String(raw?.content ?? raw?.body ?? ''),
  category: String(
    raw?.category?.name ?? raw?.categoryName ?? raw?.category ?? 'Tanya Jawab',
  ),
  authorName: String(
    raw?.author?.fullName ?? raw?.authorName ?? raw?.author?.name ?? 'Pendaki',
  ),
  createdAt: String(raw?.createdAt ?? new Date().toISOString()),
  replyCount: Number(raw?.replyCount ?? raw?.postsCount ?? raw?._count?.posts ?? 0) || 0,
});

const safeTimeLabel = (iso: string): string => {
  try {
    return formatTimeAgo(iso);
  } catch {
    return '';
  }
};

const CommunityScreen: React.FC<Props> = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppSelector((s) => s.auth.user);

  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const [createOpen, setCreateOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftCategory, setDraftCategory] = useState('Info Jalur');
  const [submitting, setSubmitting] = useState(false);
  const [draftError, setDraftError] = useState('');

  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [replies, setReplies] = useState<ThreadReply[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const loadThreads = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/community/threads', { timeout: 3500 });
      const rawList = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
          ? res.data.data
          : [];
      const remote = rawList.map(normalizeThread);
      setThreads((prev) => {
        const localDrafts = prev.filter((t) => t.localOnly);
        return [...localDrafts, ...remote];
      });
    } catch (err: any) {
      setError(
        err?.response?.status === 401
          ? 'Masuk dengan akun aktif untuk memuat diskusi server.'
          : 'Tidak dapat terhubung ke server komunitas.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadThreads(false);
  }, [loadThreads]);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return threads.filter((t) => {
      const matchCat =
        selectedCategory === 'Semua' ||
        t.category.toLowerCase() === selectedCategory.toLowerCase();
      if (!matchCat) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        t.authorName.toLowerCase().includes(q)
      );
    });
  }, [threads, search, selectedCategory]);

  const openThread = useCallback(async (thread: Thread) => {
    setActiveThread(thread);
    setReplies([]);
    setReplyText('');
    if (thread.localOnly) return;
    setLoadingReplies(true);
    try {
      const res = await apiClient.get(`/community/threads/${thread.id}/posts`, {
        timeout: 3500,
      });
      const raw = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
          ? res.data.data
          : [];
      setReplies(
        raw.map((p: any, i: number) => ({
          id: String(p?.id ?? `reply-${i}`),
          authorName: String(p?.author?.fullName ?? p?.authorName ?? 'Pendaki'),
          content: String(p?.content ?? ''),
          createdAt: String(p?.createdAt ?? new Date().toISOString()),
        })),
      );
    } catch {
      setReplies([]);
    } finally {
      setLoadingReplies(false);
    }
  }, []);

  const handleCreateThread = useCallback(async () => {
    if (draftTitle.trim().length < 4) {
      setDraftError('Judul minimal 4 karakter.');
      return;
    }
    if (draftContent.trim().length < 8) {
      setDraftError('Isi diskusi minimal 8 karakter.');
      return;
    }
    setDraftError('');
    setSubmitting(true);
    const title = draftTitle.trim();
    const content = draftContent.trim();

    try {
      const res = await apiClient.post(
        '/community/threads',
        { title, content, categoryId: draftCategory },
        { timeout: 4000 },
      );
      if (res.data?.id) {
        const created = normalizeThread(res.data, 0);
        setThreads((prev) => [created, ...prev]);
      } else {
        throw new Error('queued');
      }
    } catch {
      const localThread: Thread = {
        id: `local-${Date.now()}`,
        title,
        content,
        category: draftCategory,
        authorName: user?.fullName || 'Anda',
        createdAt: new Date().toISOString(),
        replyCount: 0,
        localOnly: true,
      };
      setThreads((prev) => [localThread, ...prev]);
      Alert.alert(
        'Tersimpan lokal',
        'Server komunitas belum terhubung. Diskusi Anda ditampilkan sementara di perangkat ini.',
      );
    } finally {
      setSubmitting(false);
      setDraftTitle('');
      setDraftContent('');
      setCreateOpen(false);
    }
  }, [draftTitle, draftContent, draftCategory, user?.fullName]);

  const handleSendReply = useCallback(async () => {
    if (!activeThread || !replyText.trim()) return;
    const text = replyText.trim();
    setSendingReply(true);
    try {
      if (!activeThread.localOnly) {
        await apiClient.post(
          '/community/posts',
          { threadId: activeThread.id, content: text },
          { timeout: 3500 },
        );
      }
      const nextReply: ThreadReply = {
        id: `r-${Date.now()}`,
        authorName: user?.fullName || 'Anda',
        content: text,
        createdAt: new Date().toISOString(),
        localOnly: activeThread.localOnly,
      };
      setReplies((prev) => [...prev, nextReply]);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id ? { ...t, replyCount: t.replyCount + 1 } : t,
        ),
      );
      setReplyText('');
    } catch {
      const localReply: ThreadReply = {
        id: `r-local-${Date.now()}`,
        authorName: user?.fullName || 'Anda',
        content: text,
        createdAt: new Date().toISOString(),
        localOnly: true,
      };
      setReplies((prev) => [...prev, localReply]);
      setReplyText('');
    } finally {
      setSendingReply(false);
    }
  }, [activeThread, replyText, user?.fullName]);

  const isFiltered = search.trim().length > 0 || selectedCategory !== 'Semua';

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
            <Text style={[Typography.h3, { color: colors.text }]}>Komunitas</Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Diskusi jalur, cuaca lapangan, dan catatan pendakian
            </Text>
          </View>
          <Button
            title="Buat"
            icon="plus"
            size="sm"
            onPress={() => setCreateOpen(true)}
            accessibilityLabel="Buat diskusi baru"
          />
        </View>

        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Cari topik, jalur, atau penulis..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              active={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredThreads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadThreads(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          error ? (
            <ErrorMessage
              message={error}
              variant={threads.length > 0 ? 'inline' : 'card'}
              onRetry={() => loadThreads(false)}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <Card onPress={() => openThread(item)} style={styles.threadCard}>
            <View style={styles.threadHeader}>
              <Avatar name={item.authorName} size={34} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text
                  style={[Typography.subtitle2, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {item.authorName}
                </Text>
                <Text style={[Typography.caption, { color: colors.textTertiary }]}>
                  {safeTimeLabel(item.createdAt)}
                </Text>
              </View>
              <View style={styles.badgeRow}>
                {item.localOnly ? <Badge variant="warning">Lokal</Badge> : null}
                <Badge variant="primary">{item.category}</Badge>
              </View>
            </View>

            <Text
              style={[Typography.h4, { color: colors.text, marginTop: Spacing.sm }]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            {item.content ? (
              <Text
                style={[
                  Typography.body2,
                  { color: colors.textSecondary, marginTop: 4 },
                ]}
                numberOfLines={2}
              >
                {item.content}
              </Text>
            ) : null}

            <View
              style={[
                styles.threadFooter,
                { borderTopColor: colors.borderLight },
              ]}
            >
              <View style={styles.metaItem}>
                <Icon
                  name="comment-outline"
                  size={15}
                  color={colors.textSecondary}
                />
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  {item.replyCount} balasan
                </Text>
              </View>
              <Text style={[Typography.caption, { color: colors.primary }]}>
                Buka diskusi
              </Text>
            </View>
          </Card>
        )}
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
                Memuat diskusi komunitas...
              </Text>
            </Card>
          ) : isFiltered ? (
            <EmptyState
              icon="forum-outline"
              title="Tidak ada diskusi yang cocok"
              message="Ubah kata kunci pencarian atau pilih kategori lain."
              actionLabel="Reset filter"
              onAction={() => {
                setSearch('');
                setSelectedCategory('Semua');
              }}
            />
          ) : (
            <EmptyState
              icon="forum-outline"
              title="Belum ada diskusi"
              message={
                error
                  ? 'Saat terhubung ke server, diskusi terbaru akan muncul di sini. Anda juga dapat menulis draf lokal.'
                  : 'Mulai diskusi pertama tentang kondisi jalur atau rencana pendakian.'
              }
              actionLabel="Buat diskusi baru"
              onAction={() => setCreateOpen(true)}
            />
          )
        }
      />

      {/* Create Thread Sheet */}
      <BottomSheetModal
        visible={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setDraftError('');
        }}
        title="Buat diskusi baru"
        footer={
          <Button
            title="Kirim diskusi"
            icon="send"
            size="lg"
            fullWidth
            loading={submitting}
            onPress={handleCreateThread}
          />
        }
      >
        <View style={styles.formStack}>
          <View style={styles.fieldGroup}>
            <Text style={[Typography.label, { color: colors.text }]}>
              Kategori
            </Text>
            <View style={styles.wrapChips}>
              {CATEGORIES.filter((c) => c !== 'Semua').map((cat) => (
                <Chip
                  key={cat}
                  label={cat}
                  active={draftCategory === cat}
                  onPress={() => setDraftCategory(cat)}
                />
              ))}
            </View>
          </View>

          <Input
            label="Judul"
            placeholder="Contoh: Kondisi sumber air jalur Selo"
            value={draftTitle}
            onChangeText={setDraftTitle}
          />

          <Input
            label="Isi diskusi"
            placeholder="Tulis informasi jalur, pertanyaan, atau catatan singkat Anda..."
            value={draftContent}
            onChangeText={setDraftContent}
            multiline
          />

          {draftError ? (
            <ErrorMessage message={draftError} variant="inline" />
          ) : null}
        </View>
      </BottomSheetModal>

      {/* Thread Detail Sheet */}
      <BottomSheetModal
        visible={activeThread !== null}
        onClose={() => setActiveThread(null)}
        title={activeThread?.category || 'Diskusi'}
        footer={
          <View style={styles.replyComposer}>
            <Input
              placeholder="Tulis balasan..."
              value={replyText}
              onChangeText={setReplyText}
              wrapperStyle={{ flex: 1 }}
            />
            <Button
              title="Kirim"
              loading={sendingReply}
              disabled={!replyText.trim()}
              onPress={handleSendReply}
            />
          </View>
        }
      >
        {activeThread ? (
          <View style={styles.detailStack}>
            <View style={styles.threadHeader}>
              <Avatar name={activeThread.authorName} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={[Typography.subtitle2, { color: colors.text }]}>
                  {activeThread.authorName}
                </Text>
                <Text style={[Typography.caption, { color: colors.textTertiary }]}>
                  {safeTimeLabel(activeThread.createdAt)}
                </Text>
              </View>
            </View>
            <Text style={[Typography.h3, { color: colors.text }]}>
              {activeThread.title}
            </Text>
            <Text style={[Typography.body1, { color: colors.textSecondary }]}>
              {activeThread.content}
            </Text>

            <View
              style={[
                styles.repliesSection,
                { borderTopColor: colors.borderLight },
              ]}
            >
              <Text style={[Typography.label, { color: colors.text }]}>
                Balasan ({replies.length})
              </Text>
              {loadingReplies ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : replies.length === 0 ? (
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  Belum ada balasan.
                </Text>
              ) : (
                replies.map((r) => (
                  <View
                    key={r.id}
                    style={[
                      styles.replyItem,
                      {
                        backgroundColor: colors.muted,
                        borderColor: colors.borderLight,
                      },
                    ]}
                  >
                    <View style={styles.replyTop}>
                      <Text style={[Typography.caption, { color: colors.text }]}>
                        {r.authorName}
                      </Text>
                      <Text style={[Typography.caption, { color: colors.textTertiary }]}>
                        {r.localOnly ? 'Lokal' : safeTimeLabel(r.createdAt)}
                      </Text>
                    </View>
                    <Text
                      style={[
                        Typography.body2,
                        { color: colors.textSecondary, marginTop: 4 },
                      ]}
                    >
                      {r.content}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </View>
        ) : null}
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
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  threadCard: {},
  threadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 4,
    flexShrink: 0,
  },
  threadFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.ms,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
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
  detailStack: {
    gap: Spacing.ms,
  },
  repliesSection: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    gap: Spacing.sm,
  },
  replyItem: {
    padding: Spacing.ms,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  replyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  replyComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
});

export default CommunityScreen;
