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
import { useOfflineSync } from '../hooks/useOfflineSync';

export function AuditScreen() {
  const audits = useDataStore((state) => state.audits);
  const addAudit = useDataStore((state) => state.addAudit);
  const canAccessFeature = useAppStore((state) => state.canAccessFeature);
  const { isOnline } = useOfflineSync();
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [targetUrl, setTargetUrl] = useState('');
  const [competitors, setCompetitors] = useState('');

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleCreateAudit = () => {
    if (!canAccessFeature('website-audit')) {
      Alert.alert('Feature Locked', 'Website audits require at least the Basic tier. Upgrade to unlock.');
      return;
    }

    if (!targetUrl.trim()) {
      Alert.alert('Error', 'Please enter a target URL.');
      return;
    }

    const audit = {
      id: Date.now(),
      targetUrl: targetUrl.trim(),
      competitors: competitors.split(',').map((c) => c.trim()).filter(Boolean),
      auditResult: '',
      strategicPlan: '',
      status: 'processing' as const,
      createdAt: new Date().toISOString(),
    };
    addAudit(audit);

    // Simulate AI processing
    setTimeout(() => {
      // In a real app, this would call the AI API
    }, 2000);

    setTargetUrl('');
    setCompetitors('');
    setShowForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'processing': return '#F59E0B';
      case 'failed': return '#EF4444';
      default: return '#6B7280';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.title}>Website Audit</Text>
        <Text style={styles.subtitle}>AI-powered competitor analysis</Text>
      </LinearGradient>

      <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(!showForm)}>
        <LinearGradient colors={['#7C3AED', '#0A84FF']} style={styles.addButtonGradient}>
          <Text style={styles.addButtonText}>{showForm ? 'Cancel' : '+ New Audit'}</Text>
        </LinearGradient>
      </TouchableOpacity>

      {showForm && (
        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Target URL (e.g., https://example.com)"
            placeholderTextColor="#6B7280"
            value={targetUrl}
            onChangeText={setTargetUrl}
            keyboardType="url"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Competitors (comma-separated URLs)"
            placeholderTextColor="#6B7280"
            value={competitors}
            onChangeText={setCompetitors}
          />
          <TouchableOpacity style={styles.submitButton} onPress={handleCreateAudit}>
            <Text style={styles.submitButtonText}>Start Audit</Text>
          </TouchableOpacity>
        </View>
      )}

      {audits.map((audit) => (
        <View key={audit.id} style={styles.auditCard}>
          <View style={styles.auditHeader}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(audit.status) }]}>
              <Text style={styles.statusText}>{audit.status.toUpperCase()}</Text>
            </View>
            <Text style={styles.auditUrl} numberOfLines={1}>{audit.targetUrl}</Text>
          </View>

          {audit.competitors.length > 0 && (
            <Text style={styles.competitorsText}>
              Competitors: {audit.competitors.join(', ')}
            </Text>
          )}

          {audit.status === 'processing' && (
            <View style={styles.processingContainer}>
              <Text style={styles.processingText}>🤖 AI is analyzing...</Text>
              <Text style={styles.processingSubtext}>This may take 2-3 minutes</Text>
            </View>
          )}

          {audit.status === 'completed' && (
            <View style={styles.resultsContainer}>
              {audit.auditResult && (
                <View style={styles.resultSection}>
                  <Text style={styles.resultTitle}>📊 Audit Results</Text>
                  <Text style={styles.resultText}>{audit.auditResult}</Text>
                </View>
              )}
              {audit.strategicPlan && (
                <View style={styles.resultSection}>
                  <Text style={styles.resultTitle}>🎯 Strategic Plan</Text>
                  <Text style={styles.resultText}>{audit.strategicPlan}</Text>
                </View>
              )}
            </View>
          )}

          {audit.status === 'failed' && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>❌ Audit failed. Please try again.</Text>
            </View>
          )}
        </View>
      ))}

      {audits.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No audits yet</Text>
          <Text style={styles.emptyStateSubtext}>Analyze your competitors with AI</Text>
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
  addButton: { marginHorizontal: 16, marginBottom: 16, borderRadius: 12, overflow: 'hidden' },
  addButtonGradient: { paddingVertical: 14, alignItems: 'center' },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  formContainer: { padding: 16, backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 16, borderRadius: 16, marginBottom: 16 },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  submitButton: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  auditCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 },
  auditHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 8 },
  statusText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  auditUrl: { fontSize: 16, fontWeight: 'bold', color: '#fff', flex: 1 },
  competitorsText: { fontSize: 12, color: '#9CA3AF', marginBottom: 12 },
  processingContainer: { alignItems: 'center', padding: 20 },
  processingText: { fontSize: 16, color: '#F59E0B', marginBottom: 4 },
  processingSubtext: { fontSize: 12, color: '#6B7280' },
  resultsContainer: { marginTop: 8 },
  resultSection: { marginBottom: 12 },
  resultTitle: { fontSize: 14, fontWeight: 'bold', color: '#A78BFA', marginBottom: 4 },
  resultText: { fontSize: 13, color: '#9CA3AF', lineHeight: 20 },
  errorContainer: { alignItems: 'center', padding: 12 },
  errorText: { fontSize: 14, color: '#EF4444' },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyStateText: { fontSize: 18, color: '#fff', fontWeight: 'bold' },
  emptyStateSubtext: { fontSize: 14, color: '#6B7280', marginTop: 8 },
  bottomPadding: { height: 100 },
});
