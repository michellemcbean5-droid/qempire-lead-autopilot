import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDataStore } from '../store/useDataStore';
import { useAppStore } from '../store/useAppStore';
import { useAI } from '../hooks/useAI';
import { useOfflineSync } from '../hooks/useOfflineSync';

const { width } = Dimensions.get('window');

export function DashboardScreen() {
  const stats = useDataStore((state) => state.stats);
  const leads = useDataStore((state) => state.leads);
  const campaigns = useDataStore((state) => state.campaigns);
  const isLoading = useDataStore((state) => state.isLoading);
  const setStats = useDataStore((state) => state.setStats);
  const { isOnline, syncData } = useOfflineSync();
  const { generateDashboardInsights } = useAI();
  const canAccessFeature = useAppStore((state) => state.canAccessFeature);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Calculate stats from leads and campaigns
    const totalLeads = leads.length;
    const hotLeads = leads.filter(l => l.score === 'hot').length;
    const warmLeads = leads.filter(l => l.score === 'warm').length;
    const coldLeads = leads.filter(l => l.score === 'cold').length;
    const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
    const completedCampaigns = campaigns.filter(c => c.status === 'completed').length;
    const totalConversions = campaigns.reduce((sum, c) => sum + (c.conversions || 0), 0);
    const emailsSent = campaigns.reduce((sum, c) => sum + (c.emailsSent || 0), 0);
    const emailsOpened = campaigns.reduce((sum, c) => sum + (c.emailsOpened || 0), 0);
    const openRate = emailsSent > 0 ? Math.round((emailsOpened / emailsSent) * 100) : 0;
    const pipelineValue = leads.reduce((sum, l) => sum + (l.pipelineValue || 0), 0);
    const conversionRate = totalLeads > 0 ? Math.round((totalConversions / totalLeads) * 100) : 0;

    const newStats = {
      totalLeads,
      emailsSent,
      openRate,
      pipelineValue,
      hotLeads,
      warmLeads,
      coldLeads,
      activeCampaigns,
      completedCampaigns,
      totalConversions,
      conversionRate,
    };

    setStats(newStats);
    generateDashboardInsights(newStats);
  }, [leads, campaigns, setStats, generateDashboardInsights]);

  const onRefresh = async () => {
    setRefreshing(true);
    await syncData();
    setRefreshing(false);
  };

  const StatCard = ({ title, value, subtitle, color, icon }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.greeting}>Dashboard</Text>
        <Text style={styles.subGreeting}>
          {isOnline ? 'Real-time data' : 'Offline mode - cached data'}
        </Text>
      </LinearGradient>

      <View style={styles.statsGrid}>
        <StatCard
          title="Total Leads"
          value={stats?.totalLeads || 0}
          subtitle={`${stats?.hotLeads || 0} hot`}
          color="#7C3AED"
          icon="🎯"
        />
        <StatCard
          title="Pipeline Value"
          value={`$${((stats?.pipelineValue || 0) / 1000).toFixed(0)}k`}
          subtitle="Estimated"
          color="#0A84FF"
          icon="💰"
        />
        <StatCard
          title="Open Rate"
          value={`${stats?.openRate || 0}%`}
          subtitle="Industry avg: 21%"
          color="#10B981"
          icon="📧"
        />
        <StatCard
          title="Conversions"
          value={stats?.totalConversions || 0}
          subtitle={`${stats?.conversionRate || 0}% rate`}
          color="#F59E0B"
          icon="✅"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lead Distribution</Text>
        <View style={styles.leadDistribution}>
          <View style={styles.distributionBar}>
            <View style={[styles.distributionSegment, { backgroundColor: '#EF4444', flex: stats?.hotLeads || 1 }]} />
            <View style={[styles.distributionSegment, { backgroundColor: '#F59E0B', flex: stats?.warmLeads || 1 }]} />
            <View style={[styles.distributionSegment, { backgroundColor: '#6B7280', flex: stats?.coldLeads || 1 }]} />
          </View>
          <View style={styles.distributionLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
              <Text style={styles.legendText}>Hot ({stats?.hotLeads || 0})</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.legendText}>Warm ({stats?.warmLeads || 0})</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#6B7280' }]} />
              <Text style={styles.legendText}>Cold ({stats?.coldLeads || 0})</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Campaigns</Text>
        <View style={styles.campaignStats}>
          <View style={styles.campaignStat}>
            <Text style={styles.campaignStatValue}>{stats?.activeCampaigns || 0}</Text>
            <Text style={styles.campaignStatLabel}>Active</Text>
          </View>
          <View style={styles.campaignStat}>
            <Text style={styles.campaignStatValue}>{stats?.completedCampaigns || 0}</Text>
            <Text style={styles.campaignStatLabel}>Completed</Text>
          </View>
          <View style={styles.campaignStat}>
            <Text style={styles.campaignStatValue}>{campaigns.filter(c => c.status === 'draft').length}</Text>
            <Text style={styles.campaignStatLabel}>Draft</Text>
          </View>
        </View>
      </View>

      {canAccessFeature('advanced-analytics') && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Insights</Text>
          <TouchableOpacity style={styles.aiInsightCard}>
            <Text style={styles.aiInsightIcon}>🤖</Text>
            <View style={styles.aiInsightContent}>
              <Text style={styles.aiInsightTitle}>Predictive Analytics</Text>
              <Text style={styles.aiInsightText}>
                AI predicts 3x growth potential with optimized outreach timing
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A1A',
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  subGreeting: {
    fontSize: 14,
    color: '#A78BFA',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: (width - 56) / 2,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  statTitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  statSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  leadDistribution: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
  },
  distributionBar: {
    height: 8,
    borderRadius: 4,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  distributionSegment: {
    height: '100%',
  },
  distributionLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  campaignStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
  },
  campaignStat: {
    alignItems: 'center',
  },
  campaignStatValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  campaignStatLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  aiInsightCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.3)',
  },
  aiInsightIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  aiInsightContent: {
    flex: 1,
  },
  aiInsightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A78BFA',
  },
  aiInsightText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  bottomPadding: {
    height: 100,
  },
});
