import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDataStore } from '../store/useDataStore';
import { useAppStore } from '../store/useAppStore';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { useAI } from '../hooks/useAI';

export function AnalyticsScreen() {
  const stats = useDataStore((state) => state.stats);
  const leads = useDataStore((state) => state.leads);
  const campaigns = useDataStore((state) => state.campaigns);
  const canAccessFeature = useAppStore((state) => state.canAccessFeature);
  const { isOnline, syncData } = useOfflineSync();
  const { generateDashboardInsights } = useAI();
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    if (stats) {
      generateDashboardInsights(stats);
    }
  }, [stats, generateDashboardInsights]);

  const onRefresh = async () => {
    setRefreshing(true);
    await syncData();
    setRefreshing(false);
  };

  const getConversionFunnel = () => {
    const total = stats?.totalLeads || 0;
    const sent = stats?.emailsSent || 0;
    const opened = stats?.emailsOpened || 0;
    const converted = stats?.totalConversions || 0;

    return [
      { stage: 'Leads', count: total, color: '#7C3AED' },
      { stage: 'Emails Sent', count: sent, color: '#0A84FF' },
      { stage: 'Opened', count: opened, color: '#10B981' },
      { stage: 'Converted', count: converted, color: '#F59E0B' },
    ];
  };

  const getLeadScoreDistribution = () => {
    const hot = leads.filter(l => l.score === 'hot').length;
    const warm = leads.filter(l => l.score === 'warm').length;
    const cold = leads.filter(l => l.score === 'cold').length;
    const total = leads.length || 1;

    return [
      { label: 'Hot', value: hot, percentage: Math.round((hot / total) * 100), color: '#EF4444' },
      { label: 'Warm', value: warm, percentage: Math.round((warm / total) * 100), color: '#F59E0B' },
      { label: 'Cold', value: cold, percentage: Math.round((cold / total) * 100), color: '#6B7280' },
    ];
  };

  const getCampaignPerformance = () => {
    return campaigns
      .filter(c => c.status === 'completed' || c.status === 'active')
      .map(c => ({
        name: c.name,
        sent: c.emailsSent || 0,
        opened: c.emailsOpened || 0,
        rate: c.emailsSent > 0 ? Math.round((c.emailsOpened / c.emailsSent) * 100) : 0,
      }))
      .sort((a, b) => b.rate - a.rate)
      .slice(0, 5);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>
          {isOnline ? 'Real-time data' : 'Offline mode'}
        </Text>
      </LinearGradient>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.timeRangeContainer}
        contentContainerStyle={styles.timeRangeContent}
      >
        {(['7d', '30d', '90d', 'all'] as const).map((range) => (
          <TouchableOpacity
            key={range}
            style={[
              styles.timeRangeButton,
              timeRange === range && styles.timeRangeButtonActive,
            ]}
            onPress={() => setTimeRange(range)}
          >
            <Text
              style={[
                styles.timeRangeText,
                timeRange === range && styles.timeRangeTextActive,
              ]}
            >
              {range === 'all' ? 'All Time' : `Last ${range}`}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* KPI Cards */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{stats?.totalLeads || 0}</Text>
          <Text style={styles.kpiLabel}>Total Leads</Text>
          <Text style={styles.kpiChange}>+12% vs last period</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{stats?.emailsSent || 0}</Text>
          <Text style={styles.kpiLabel}>Emails Sent</Text>
          <Text style={styles.kpiChange}>+8% vs last period</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{stats?.openRate || 0}%</Text>
          <Text style={styles.kpiLabel}>Open Rate</Text>
          <Text style={[styles.kpiChange, { color: (stats?.openRate || 0) >= 20 ? '#10B981' : '#F59E0B' }]}>
            {(stats?.openRate || 0) >= 20 ? 'Above avg' : 'Below avg'}
          </Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{stats?.totalConversions || 0}</Text>
          <Text style={styles.kpiLabel}>Conversions</Text>
          <Text style={styles.kpiChange}>{stats?.conversionRate || 0}% rate</Text>
        </View>
      </View>

      {/* Conversion Funnel */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Conversion Funnel</Text>
        <View style={styles.funnelContainer}>
          {getConversionFunnel().map((stage, index) => (
            <View key={stage.stage} style={styles.funnelRow}>
              <View style={styles.funnelLabel}>
                <Text style={styles.funnelStage}>{stage.stage}</Text>
                <Text style={styles.funnelCount}>{stage.count}</Text>
              </View>
              <View style={styles.funnelBarContainer}>
                <View
                  style={[
                    styles.funnelBar,
                    {
                      backgroundColor: stage.color,
                      width: `${Math.max((stage.count / (getConversionFunnel()[0].count || 1)) * 100, 5)}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Lead Score Distribution */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lead Quality</Text>
        <View style={styles.distributionContainer}>
          {getLeadScoreDistribution().map((item) => (
            <View key={item.label} style={styles.distributionItem}>
              <View style={styles.distributionHeader}>
                <View style={[styles.distributionDot, { backgroundColor: item.color }]} />
                <Text style={styles.distributionLabel}>{item.label}</Text>
                <Text style={styles.distributionValue}>{item.value}</Text>
              </View>
              <View style={styles.distributionBarBg}>
                <View
                  style={[
                    styles.distributionBar,
                    { backgroundColor: item.color, width: `${item.percentage}%` },
                  ]}
                />
              </View>
              <Text style={styles.distributionPercent}>{item.percentage}%</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Campaign Performance */}
      {canAccessFeature('advanced-analytics') && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Campaigns</Text>
          {getCampaignPerformance().map((campaign, index) => (
            <View key={campaign.name} style={styles.campaignRow}>
              <Text style={styles.campaignRank}>#{index + 1}</Text>
              <View style={styles.campaignInfo}>
                <Text style={styles.campaignName} numberOfLines={1}>
                  {campaign.name}
                </Text>
                <Text style={styles.campaignStats}>
                  {campaign.sent} sent • {campaign.opened} opened
                </Text>
              </View>
              <View style={styles.campaignRate}>
                <Text style={styles.campaignRateText}>{campaign.rate}%</Text>
              </View>
            </View>
          ))}
          {getCampaignPerformance().length === 0 && (
            <Text style={styles.emptyText}>No campaign data yet</Text>
          )}
        </View>
      )}

      {/* Pipeline Value */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pipeline Value</Text>
        <View style={styles.pipelineCard}>
          <Text style={styles.pipelineValue}>
            ${((stats?.pipelineValue || 0) / 1000).toFixed(1)}k
          </Text>
          <Text style={styles.pipelineLabel}>Estimated pipeline value</Text>
          <View style={styles.pipelineBreakdown}>
            <View style={styles.pipelineItem}>
              <Text style={styles.pipelineItemValue}>
                ${((stats?.pipelineValue || 0) * 0.6 / 1000).toFixed(1)}k
              </Text>
              <Text style={styles.pipelineItemLabel}>Hot leads</Text>
            </View>
            <View style={styles.pipelineItem}>
              <Text style={styles.pipelineItemValue}>
                ${((stats?.pipelineValue || 0) * 0.3 / 1000).toFixed(1)}k
              </Text>
              <Text style={styles.pipelineItemLabel}>Warm leads</Text>
            </View>
            <View style={styles.pipelineItem}>
              <Text style={styles.pipelineItemValue}>
                ${((stats?.pipelineValue || 0) * 0.1 / 1000).toFixed(1)}k
              </Text>
              <Text style={styles.pipelineItemLabel}>Cold leads</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A1A' },
  header: { padding: 24, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 14, color: '#A78BFA', marginTop: 4 },
  timeRangeContainer: { marginTop: 16, marginBottom: 8 },
  timeRangeContent: { paddingHorizontal: 16, gap: 8 },
  timeRangeButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)' },
  timeRangeButtonActive: { backgroundColor: '#7C3AED' },
  timeRangeText: { color: '#9CA3AF', fontSize: 14 },
  timeRangeTextActive: { color: '#fff', fontWeight: 'bold' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12 },
  kpiCard: { flex: 1, minWidth: '45%', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16 },
  kpiValue: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  kpiLabel: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  kpiChange: { fontSize: 12, color: '#10B981', marginTop: 4 },
  section: { padding: 16, marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  funnelContainer: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16 },
  funnelRow: { marginBottom: 12 },
  funnelLabel: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  funnelStage: { fontSize: 14, color: '#fff', fontWeight: '500' },
  funnelCount: { fontSize: 14, color: '#A78BFA', fontWeight: 'bold' },
  funnelBarContainer: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4 },
  funnelBar: { height: '100%', borderRadius: 4 },
  distributionContainer: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16 },
  distributionItem: { marginBottom: 16 },
  distributionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  distributionDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  distributionLabel: { fontSize: 14, color: '#fff', flex: 1 },
  distributionValue: { fontSize: 14, color: '#A78BFA', fontWeight: 'bold' },
  distributionBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3 },
  distributionBar: { height: '100%', borderRadius: 3 },
  distributionPercent: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  campaignRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 12, marginBottom: 8 },
  campaignRank: { fontSize: 16, fontWeight: 'bold', color: '#A78BFA', width: 30 },
  campaignInfo: { flex: 1 },
  campaignName: { fontSize: 14, color: '#fff', fontWeight: '500' },
  campaignStats: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  campaignRate: { backgroundColor: '#10B981', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  campaignRateText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  emptyText: { color: '#6B7280', fontSize: 14, textAlign: 'center', padding: 20 },
  pipelineCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, alignItems: 'center' },
  pipelineValue: { fontSize: 36, fontWeight: 'bold', color: '#10B981' },
  pipelineLabel: { fontSize: 14, color: '#9CA3AF', marginTop: 4 },
  pipelineBreakdown: { flexDirection: 'row', marginTop: 16, width: '100%' },
  pipelineItem: { flex: 1, alignItems: 'center' },
  pipelineItemValue: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  pipelineItemLabel: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  bottomPadding: { height: 100 },
});
