import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { RootState } from '../../shared/store';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../config/theme';
import { Card, SectionHeader, Avatar } from '../../shared/components/ui';

const QUICK_ACTIONS = [
  { id: '1', label: 'SOS', icon: 'alarm-light', color: Colors.danger, bg: Colors.dangerFaded, route: 'Emergency' },
  { id: '2', label: 'Check In', icon: 'map-marker-check', color: Colors.warning, bg: Colors.warningFaded, route: 'CheckInOut' },
  { id: '3', label: 'Cari Tim', icon: 'account-group', color: Colors.primary, bg: Colors.primaryFaded, route: 'FindTeam' },
  { id: '4', label: 'Forum', icon: 'forum', color: Colors.info, bg: Colors.infoFaded, route: 'Community' },
  { id: '5', label: 'Map', icon: 'map', color: Colors.secondary, bg: Colors.secondaryFaded, route: 'Maps' },
  { id: '6', label: 'Market', icon: 'storefront', color: Colors.accent, bg: Colors.accentFaded, route: 'Marketplace' },
];

const RECOMMENDATIONS = [
  { id: '1', name: 'Gunung Merbabu', match: '95%', reason: 'Level Intermediate, budget pas, cuaca cerah', difficulty: 5 },
  { id: '2', name: 'Gunung Prau', match: '88%', reason: 'Sunrise view terbaik, cocok pemula', difficulty: 3 },
  { id: '3', name: 'Gunung Lawu', match: '82%', reason: 'Jalur landai, banyak air, trek sepi', difficulty: 4 },
];

const RECENT_POSTS = [
  { id: '1', title: 'Info Terbaru Jalur Cibodas', author: 'Ranger Budi', category: 'Info Jalur' },
  { id: '2', title: 'Review Carrier Eiger 45L', author: 'DewiPendaki', category: 'Gear Review' },
];

const DashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const insets = useSafeAreaInsets();
  const [hasActiveTrip] = useState(true);
  const [weatherAlert] = useState<{ type: 'red' | 'yellow' | 'green'; msg: string }>({
    type: 'yellow',
    msg: 'Kabut tebal terpantau di Gede-Pangrango. Hati-hati.',
  });

  const weatherColors = {
    red: { bg: Colors.dangerFaded, fg: Colors.danger },
    yellow: { bg: Colors.warningFaded, fg: Colors.warning },
    green: { bg: Colors.successFaded, fg: Colors.success },
  }[weatherAlert.type];

  const firstName = user?.fullName?.split(' ')[0] || 'Pendaki';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>Hai, {firstName}!</Text>
          <Text style={styles.greetingSubtitle}>Siap berpetualang hari ini?</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Profile')}
          style={styles.profileBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Avatar name={user?.fullName || 'Pendaki'} uri={user?.avatar} size={42} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Active trip — hero */}
        {hasActiveTrip && (
          <TouchableOpacity
            style={styles.hero}
            activeOpacity={0.92}
            onPress={() => navigation.navigate('GPSTracker')}
          >
            <View style={styles.heroOrbA} />
            <View style={styles.heroOrbB} />

            <View style={styles.heroTopRow}>
              <View style={styles.heroLabelRow}>
                <Icon name="terrain" size={18} color="#BBF7D0" />
                <Text style={styles.heroLabel}>Pendakian Aktif</Text>
              </View>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            </View>

            <Text style={styles.heroMountain}>Gunung Gede — Cibodas</Text>

            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>
            <View style={styles.heroMetaRow}>
              <Text style={styles.heroMeta}>3.2 / 8.5 km</Text>
              <Text style={styles.heroMeta}>2j 15m · 1.840 mdp</Text>
            </View>

            <View style={styles.heroActions}>
              <TouchableOpacity style={styles.heroActionBtn}>
                <Icon name="pause" size={16} color={Colors.textInverse} />
                <Text style={styles.heroActionText}>Jeda</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.heroActionBtn}>
                <Icon name="flag" size={16} color={Colors.textInverse} />
                <Text style={styles.heroActionText}>Selesai</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}

        {/* Weather banner */}
        {weatherAlert && (
          <View style={[styles.weatherBanner, { backgroundColor: weatherColors.bg }]}>
            <Icon name="alert" size={20} color={weatherColors.fg} />
            <Text style={[styles.weatherText, { color: weatherColors.fg }]}>
              {weatherAlert.msg}
            </Text>
          </View>
        )}

        {/* Quick actions */}
        <View style={styles.section}>
          <SectionHeader title="Aksi Cepat" />
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map(action => (
              <TouchableOpacity
                key={action.id}
                style={styles.actionCard}
                onPress={() => navigation.navigate(action.route)}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.bg }]}>
                  <Icon name={action.icon as any} size={22} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recommendations */}
        <View style={styles.section}>
          <SectionHeader
            title="Rekomendasi"
            eyebrow="AI MATCH"
            actionLabel="Lihat semua"
            onAction={() => navigation.navigate('Maps')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recommendScroll}
          >
            {RECOMMENDATIONS.map(rec => (
              <TouchableOpacity
                key={rec.id}
                style={styles.recommendCard}
                onPress={() => navigation.navigate('MountainDetail', { mountain: rec })}
                activeOpacity={0.85}
              >
                <View style={styles.recommendImage}>
                  <Icon name="image-filter-hdr" size={40} color="rgba(255,255,255,0.85)" />
                </View>
                <View style={styles.matchBadge}>
                  <Text style={styles.matchText}>{rec.match}</Text>
                </View>
                <View style={styles.recommendBody}>
                  <Text style={styles.recommendName}>{rec.name}</Text>
                  <View style={styles.difficultyRow}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <View
                        key={i}
                        style={[
                          styles.difficultyDot,
                          { backgroundColor: i <= rec.difficulty ? Colors.primary : Colors.border },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={styles.recommendReason} numberOfLines={2}>
                    {rec.reason}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Forum posts */}
        <View style={styles.section}>
          <SectionHeader
            title="Forum Terbaru"
            actionLabel="Lihat semua"
            onAction={() => navigation.navigate('Community')}
          />
          <Card padded={false} style={styles.postsCard}>
            {RECENT_POSTS.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.postRow, index > 0 && styles.postRowBorder]}
                onPress={() => navigation.navigate('ThreadDetail', { thread: item })}
                activeOpacity={0.7}
              >
                <Avatar name={item.author} size={38} />
                <View style={styles.postInfo}>
                  <Text style={styles.postTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.postMeta}>
                    {item.author} · {item.category}
                  </Text>
                </View>
                <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
              </TouchableOpacity>
            ))}
          </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  greeting: { flex: 1 },
  greetingTitle: { ...Typography.h3, color: Colors.text, fontWeight: '800' },
  greetingSubtitle: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  profileBtn: { padding: 2 },

  content: { paddingBottom: Spacing.xxl },

  hero: {
    marginHorizontal: Spacing.screenPadding,
    marginTop: Spacing.md,
    backgroundColor: Colors.primaryDark,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md + 2,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  heroOrbA: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  heroOrbB: {
    position: 'absolute',
    bottom: -50,
    left: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  heroLabelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  heroLabel: { color: '#DCFCE7', fontWeight: '700', fontSize: 14, letterSpacing: 0.2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
    gap: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.successLight },
  liveText: { color: Colors.textInverse, fontWeight: '700', fontSize: 10, letterSpacing: 1 },
  heroMountain: { color: Colors.textInverse, fontSize: 20, fontWeight: '800', marginTop: 2, marginBottom: Spacing.md },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { width: '38%', height: '100%', backgroundColor: Colors.textInverse, borderRadius: 3 },
  heroMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  heroMeta: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' },
  heroActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  heroActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: BorderRadius.sm,
  },
  heroActionText: { color: Colors.textInverse, fontSize: 13, fontWeight: '600' },

  weatherBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    marginHorizontal: Spacing.screenPadding,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  weatherText: { flex: 1, fontSize: 13, fontWeight: '600' },

  section: { marginTop: Spacing.lg, paddingHorizontal: Spacing.screenPadding },

  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.sm,
  },
  actionCard: {
    flexBasis: '31.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  actionIcon: {
    width: 46,
    height: 46,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: { ...Typography.caption, color: Colors.text, fontWeight: '700' },

  recommendScroll: { paddingRight: Spacing.md, gap: Spacing.md },
  recommendCard: {
    width: 200,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
    ...Shadows.md,
  },
  recommendImage: {
    height: 104,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  matchText: { color: Colors.textInverse, fontSize: 11, fontWeight: '800' },
  recommendBody: { padding: Spacing.md },
  recommendName: { ...Typography.subtitle2, color: Colors.text, fontWeight: '800' },
  difficultyRow: { flexDirection: 'row', gap: 3, marginTop: 6 },
  difficultyDot: { width: 14, height: 4, borderRadius: 2 },
  recommendReason: { ...Typography.caption, color: Colors.textSecondary, marginTop: 6, lineHeight: 16 },

  postsCard: { overflow: 'hidden' },
  postRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  postRowBorder: { borderTopWidth: 1, borderTopColor: Colors.borderLight },
  postInfo: { flex: 1 },
  postTitle: { ...Typography.subtitle2, color: Colors.text, fontWeight: '700' },
  postMeta: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
});

export default DashboardScreen;
