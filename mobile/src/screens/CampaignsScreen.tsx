import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDataStore } from '../store/useDataStore';
import { useAppStore } from '../store/useAppStore';
import { useOfflineSync } from '../hooks/useOfflineSync';

export function CampaignsScreen() {
  const campaigns = useDataStore((state) => state.campaigns);
  const addCampaign = useDataStore((state) => state.addCampaign);
  const updateCampaign = useDataStore((state) => state.updateCampaign);
  const getCampaignLimit = useAppStore((state) => state.getCampaignLimit);
  const canAccessFeature = useAppStore((state) => state.canAccessFeature);
  const { isOnline } = useOfflineSync();
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newCampaign, setNewCampaign] = useState({ name: '', niche: '', industry: '' });
  const [filter, setFilter] = useState<'all' | 'active' | 'draft' | 'completed'>('all');

  const filteredCampaigns = campaigns.filter((c) =>
    filter === 'all' ? true : c.status === filter
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleCreateCampaign = () => {
    if (campaigns.length >= getCampaignLimit()) {
      Alert.alert('Campaign Limit Reached', `Upgrade to create more than ${getCampaignLimit()} campaigns.`);
      return;
    }

    if (!canAccessFeature('basic-campaigns')) {
      Alert.alert('Feature Locked', 'Campaigns require at least the Basic tier.');
      return;
    }

    const campaign = {
      id: Date.now(),
      name: newCampaign.name,
      status: 'draft' as const,
      niche: newCampaign.niche,
      industry: newCampaign.industry,
      totalLeads: 0,
      emailsSent: 0,
      emailsOpened: 0,
      emailsReplied: 0,
      conversions: 0,
      createdAt: new Date().toISOString(),
    };
    addCampaign(campaign);
    setNewCampaign({ name: '', niche: '', industry: '' });
    setShowForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'draft': return '#6B7280';
      case 'paused': return '#F59E0B';
      case 'completed': return '#0A84FF';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return '🟢';
      case 'draft': return '⚪';
      case 'paused': return '🟡';
      case 'completed': return '🔵';
      default: return '⚪';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.title}>Campaigns</Text>
        <Text style={styles.subtitle}>
          {campaigns.length} / {getCampaignLimit() === Infinity ? '∞' : getCampaignLimit()} campaigns
        </Text>
      </LinearGradient>

      <View style={styles.filterContainer}>
        {(['all', 'active', 'draft', 'completed'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(!showForm)}>
        <LinearGradient colors={['#7C3AED', '#0A84FF']} style={styles.addButtonGradient}>
          <Text style={styles.addButtonText}>{showForm ? 'Cancel' : '+ New Campaign'}</Text>
        </LinearGradient>
      </TouchableOpacity>

      {showForm && (
        <View style={styles.formContainer}>
          <TextInput style={styles.input} placeholder="Campaign Name" placeholderTextColor="#6B7280" value={newCampaign.name} onChangeText={(text) => setNewCampaign({ ...newCampaign, name: text })} />
          <TextInput style={styles.input} placeholder="Niche (e.g., AI Automation)" placeholderTextColor="#6B7280" value={newCampaign.niche} onChangeText={(text) => setNewCampaign({ ...newCampaign, niche: text })} />
          <TextInput style={styles.input} placeholder="Industry (e.g., SaaS)" placeholderTextColor="#6B7280" value={newCampaign.industry} onChangeText={(text) => setNewCampaign({ ...newCampaign, industry: text })} />
          <TouchableOpacity style={styles.submitButton} onPress={handleCreateCampaign}>
            <Text style={styles.submitButtonText}>Create Campaign</Text>
          </TouchableOpacity>
        </View>
      )}

      {filteredCampaigns.map((campaign) => (
        <View key={campaign.id} style={styles.campaignCard}>
          <View style={styles.campaignHeader}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(campaign.status) }]}>
              <Text style={styles.statusText}>{getStatusIcon(campaign.status)} {campaign.status.toUpperCase()}</Text>
            </View>
            <Text style={styles.campaignName}>{campaign.name}</Text>
          </View>
          <Text style={styles.campaignMeta}>{campaign.niche} • {campaign.industry}</Text>
          
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{campaign.totalLeads}</Text>
              <Text style={styles.statLabel}>Leads</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{campaign.emailsSent}</Text>
              <Text style={styles.statLabel}>Sent</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{campaign.emailsOpened}</Text>
              <Text style={styles.statLabel}>Opened</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{campaign.conversions}</Text>
              <Text style={styles.statLabel}>Converted</Text>
            </View>
          </View>

          {campaign.status === 'draft' && (
            <TouchableOpacity
              style={styles.launchButton}
              onPress={() => updateCampaign(campaign.id, { status: 'active' })}
            >
              <Text style={styles.launchButtonText}>🚀 Launch Campaign</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      {filteredCampaigns.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No campaigns yet</Text>
          <Text style={styles.emptyStateSubtext}>Create your first outreach campaign</Text>
        </View>
      )}

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A1A' },
  header: { padding: 24, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 14, color: '#A78BFA', marginTop: 4 },
  filterContainer: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 16 },
  filterButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, backgroundColor: 'rgba(255,255,255,0.05)' },
  filterButtonActive: { backgroundColor: '#7C3AED' },
  filterText: { color: '#9CA3AF', fontSize: 14 },
  filterTextActive: { color: '#fff', fontWeight: 'bold' },
  addButton: { marginHorizontal: 16, marginBottom: 16, borderRadius: 12, overflow: 'hidden' },
  addButtonGradient: { paddingVertical: 14, alignItems: 'center' },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  formContainer: { padding: 16, backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 16, borderRadius: 16, marginBottom: 16 },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  submitButton: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  campaignCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 },
  campaignHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 8 },
  statusText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  campaignName: { fontSize: 18, fontWeight: 'bold', color: '#fff', flex: 1 },
  campaignMeta: { fontSize: 14, color: '#A78BFA', marginBottom: 12 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  statLabel: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  launchButton: { backgroundColor: '#10B981', borderRadius: 12, padding: 12, alignItems: 'center' },
  launchButtonText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyStateText: { fontSize: 18, color: '#fff', fontWeight: 'bold' },
  emptyStateSubtext: { fontSize: 14, color: '#6B7280', marginTop: 8 },
  bottomPadding: { height: 100 },
});
