import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDataStore } from '../store/useDataStore';
import { useAppStore } from '../store/useAppStore';
import { useAI } from '../hooks/useAI';
import { isValidEmail } from '../ai/localAI';
import { useOfflineSync } from '../hooks/useOfflineSync';

export function LeadsScreen() {
  const leads = useDataStore((state) => state.leads);
  const addLead = useDataStore((state) => state.addLead);
  const updateLead = useDataStore((state) => state.updateLead);
  const deleteLead = useDataStore((state) => state.deleteLead);
  const canAccessFeature = useAppStore((state) => state.canAccessFeature);
  const getLeadLimit = useAppStore((state) => state.getLeadLimit);
  const { enrichLead } = useAI();
  const { isOnline } = useOfflineSync();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'hot' | 'warm' | 'cold'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    company: '',
    role: '',
    industry: '',
    website: '',
    niche: '',
  });

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || lead.score === filter;
    return matchesSearch && matchesFilter;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleAddLead = () => {
    if (leads.length >= getLeadLimit()) {
      Alert.alert(
        'Lead Limit Reached',
        `You've reached your ${getLeadLimit()} lead limit. Upgrade to add more leads.`
      );
      return;
    }

    // Validation: previously any garbage (or an empty form) was saved.
    if (!newLead.name.trim()) {
      Alert.alert('Missing Name', 'Please enter the lead\'s name.');
      return;
    }
    if (!isValidEmail(newLead.email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address for the lead.');
      return;
    }

    const lead = {
      id: Date.now(),
      ...newLead,
      niche: newLead.niche.trim() || newLead.industry || 'General',
      score: 'cold' as const,
      scoreSummary: '',
      pipelineValue: 0,
      status: 'new' as const,
      notes: '',
      source: 'manual',
      createdAt: new Date().toISOString(),
    };
    addLead(lead);
    setNewLead({ name: '', email: '', company: '', role: '', industry: '', website: '', niche: '' });
    setShowAddForm(false);
  };

  const handleScoreLead = async (leadId: number) => {
    if (!canAccessFeature('lead-scoring')) {
      Alert.alert('Feature Locked', 'Upgrade to Basic to unlock AI lead scoring.');
      return;
    }
    const lead = leads.find((l) => l.id === leadId);
    if (lead) {
      // Use the actual score the AI layer produced (cloud or on-device)
      // instead of the previous hardcoded 'warm' for every lead.
      const processed = await enrichLead(lead);
      updateLead(leadId, {
        score: processed.leadBand || 'cold',
        scoreSummary: processed.scoreSummary || `Scored ${processed.leadScore ?? 0}/100`,
      });
    }
  };

  const getScoreColor = (score: string) => {
    switch (score) {
      case 'hot': return '#EF4444';
      case 'warm': return '#F59E0B';
      case 'cold': return '#6B7280';
      default: return '#6B7280';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.title}>Leads</Text>
        <Text style={styles.subtitle}>
          {leads.length} / {getLeadLimit() === Infinity ? '∞' : getLeadLimit()} leads
        </Text>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search leads..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.filterContainer}>
        {(['all', 'hot', 'warm', 'cold'] as const).map((f) => (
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

      <TouchableOpacity style={styles.addButton} onPress={() => setShowAddForm(!showAddForm)}>
        <LinearGradient colors={['#7C3AED', '#0A84FF']} style={styles.addButtonGradient}>
          <Text style={styles.addButtonText}>{showAddForm ? 'Cancel' : '+ Add Lead'}</Text>
        </LinearGradient>
      </TouchableOpacity>

      {showAddForm && (
        <View style={styles.formContainer}>
          <TextInput style={styles.input} placeholder="Name" placeholderTextColor="#6B7280" value={newLead.name} onChangeText={(text) => setNewLead({ ...newLead, name: text })} />
          <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#6B7280" value={newLead.email} onChangeText={(text) => setNewLead({ ...newLead, email: text })} keyboardType="email-address" />
          <TextInput style={styles.input} placeholder="Company" placeholderTextColor="#6B7280" value={newLead.company} onChangeText={(text) => setNewLead({ ...newLead, company: text })} />
          <TextInput style={styles.input} placeholder="Role" placeholderTextColor="#6B7280" value={newLead.role} onChangeText={(text) => setNewLead({ ...newLead, role: text })} />
          <TextInput style={styles.input} placeholder="Industry" placeholderTextColor="#6B7280" value={newLead.industry} onChangeText={(text) => setNewLead({ ...newLead, industry: text })} />
          <TextInput style={styles.input} placeholder="Website" placeholderTextColor="#6B7280" value={newLead.website} onChangeText={(text) => setNewLead({ ...newLead, website: text })} />
          <TextInput style={styles.input} placeholder="Niche" placeholderTextColor="#6B7280" value={newLead.niche} onChangeText={(text) => setNewLead({ ...newLead, niche: text })} />
          <TouchableOpacity style={styles.submitButton} onPress={handleAddLead}>
            <Text style={styles.submitButtonText}>Add Lead</Text>
          </TouchableOpacity>
        </View>
      )}

      {filteredLeads.map((lead) => (
        <View key={lead.id} style={styles.leadCard}>
          <View style={styles.leadHeader}>
            <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(lead.score) }]}>
              <Text style={styles.scoreText}>{lead.score.toUpperCase()}</Text>
            </View>
            <Text style={styles.leadName}>{lead.name}</Text>
          </View>
          <Text style={styles.leadCompany}>{lead.company}</Text>
          <Text style={styles.leadRole}>{lead.role}</Text>
          {lead.scoreSummary && <Text style={styles.leadSummary}>{lead.scoreSummary}</Text>}
          <View style={styles.leadActions}>
            <TouchableOpacity style={styles.actionButton} onPress={() => handleScoreLead(lead.id)}>
              <Text style={styles.actionButtonText}>🤖 AI Score</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => deleteLead(lead.id)}>
              <Text style={styles.actionButtonText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {filteredLeads.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No leads found</Text>
          <Text style={styles.emptyStateSubtext}>Add your first lead or use AI scraping</Text>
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
  searchContainer: { padding: 16 },
  searchInput: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 16, color: '#fff', fontSize: 16 },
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
  leadCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 },
  leadHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  scoreBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 8 },
  scoreText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  leadName: { fontSize: 18, fontWeight: 'bold', color: '#fff', flex: 1 },
  leadCompany: { fontSize: 14, color: '#A78BFA', marginBottom: 4 },
  leadRole: { fontSize: 14, color: '#9CA3AF', marginBottom: 8 },
  leadSummary: { fontSize: 12, color: '#6B7280', marginBottom: 12, fontStyle: 'italic' },
  leadActions: { flexDirection: 'row', gap: 8 },
  actionButton: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  actionButtonText: { color: '#fff', fontSize: 12 },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyStateText: { fontSize: 18, color: '#fff', fontWeight: 'bold' },
  emptyStateSubtext: { fontSize: 14, color: '#6B7280', marginTop: 8 },
  bottomPadding: { height: 100 },
});
