import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAIStore } from '../store/useAIStore';
import { useAppStore } from '../store/useAppStore';
import { useDataStore } from '../store/useDataStore';
import { useAI } from '../hooks/useAI';

export function AIScreen() {
  const insights = useAIStore((state) => state.insights);
  const markInsightRead = useAIStore((state) => state.markInsightRead);
  const clearInsights = useAIStore((state) => state.clearInsights);
  const isAnalyzing = useAIStore((state) => state.isAnalyzing);
  const lastAnalysis = useAIStore((state) => state.lastAnalysis);
  const canAccessFeature = useAppStore((state) => state.canAccessFeature);
  const stats = useDataStore((state) => state.stats);
  const leads = useDataStore((state) => state.leads);
  const { draftOutreach } = useAI();
  const [draftingLeadId, setDraftingLeadId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showCompetitorForm, setShowCompetitorForm] = useState(false);
  const [competitorName, setCompetitorName] = useState('');
  const [competitorUrl, setCompetitorUrl] = useState('');

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // The "Take Action" button previously did nothing at all. For lead
  // insights it now drafts a personalized outreach email through the
  // multi-provider AI layer (local fallback included) and shows it.
  const handleInsightAction = async (insight: { id: string; data?: Record<string, any> }) => {
    const leadId = insight.data?.leadId;
    const lead = typeof leadId === 'number' ? leads.find((l) => l.id === leadId) : undefined;
    if (!lead) {
      markInsightRead(insight.id);
      return;
    }
    setDraftingLeadId(lead.id);
    try {
      const draft = await draftOutreach(lead);
      Alert.alert(
        `Outreach for ${lead.name} (${draft.source === 'cloud' ? draft.providerId : 'on-device'})`,
        `Subject: ${draft.subject}\n\n${draft.body}`,
      );
      markInsightRead(insight.id);
    } catch {
      Alert.alert('Draft Failed', 'Could not draft outreach right now. Please try again.');
    } finally {
      setDraftingLeadId(null);
    }
  };

  const handleAddCompetitor = () => {
    if (!competitorName.trim() || !competitorUrl.trim()) {
      Alert.alert('Error', 'Please enter both name and URL.');
      return;
    }
    setCompetitorName('');
    setCompetitorUrl('');
    setShowCompetitorForm(false);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'lead-prediction': return '🎯';
      case 'campaign-optimization': return '🚀';
      case 'market-trend': return '📈';
      case 'competitor-alert': return '⚠️';
      case 'email-score': return '✉️';
      default: return '💡';
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'lead-prediction': return '#7C3AED';
      case 'campaign-optimization': return '#0A84FF';
      case 'market-trend': return '#10B981';
      case 'competitor-alert': return '#EF4444';
      case 'email-score': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  const unreadCount = insights.filter((i) => !i.read).length;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.title}>AI Insights</Text>
        <Text style={styles.subtitle}>
          {unreadCount} new insights • {insights.length} total
        </Text>
      </LinearGradient>

      <View style={styles.statsOverview}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{insights.length}</Text>
          <Text style={styles.statLabel}>Total Insights</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{unreadCount}</Text>
          <Text style={styles.statLabel}>Unread</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {isAnalyzing ? '🔍' : lastAnalysis ? '✅' : '⏳'}
          </Text>
          <Text style={styles.statLabel}>
            {isAnalyzing ? 'Analyzing' : lastAnalysis ? 'Ready' : 'Pending'}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.addButton} onPress={() => setShowCompetitorForm(!showCompetitorForm)}>
        <LinearGradient colors={['#7C3AED', '#0A84FF']} style={styles.addButtonGradient}>
          <Text style={styles.addButtonText}>
            {showCompetitorForm ? 'Cancel' : '+ Track Competitor'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {showCompetitorForm && (
        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Competitor Name"
            placeholderTextColor="#6B7280"
            value={competitorName}
            onChangeText={setCompetitorName}
          />
          <TextInput
            style={styles.input}
            placeholder="Website URL"
            placeholderTextColor="#6B7280"
            value={competitorUrl}
            onChangeText={setCompetitorUrl}
            keyboardType="url"
          />
          <TouchableOpacity style={styles.submitButton} onPress={handleAddCompetitor}>
            <Text style={styles.submitButtonText}>Add Competitor</Text>
          </TouchableOpacity>
        </View>
      )}

      {insights.length > 0 && (
        <TouchableOpacity style={styles.clearButton} onPress={clearInsights}>
          <Text style={styles.clearButtonText}>Clear All Insights</Text>
        </TouchableOpacity>
      )}

      {insights.map((insight) => (
        <TouchableOpacity
          key={insight.id}
          style={[
            styles.insightCard,
            !insight.read && styles.unreadCard,
            { borderLeftColor: getInsightColor(insight.type) },
          ]}
          onPress={() => markInsightRead(insight.id)}
        >
          <View style={styles.insightHeader}>
            <Text style={styles.insightIcon}>{getInsightIcon(insight.type)}</Text>
            <View style={styles.insightMeta}>
              <Text style={styles.insightType}>{insight.type.replace('-', ' ').toUpperCase()}</Text>
              {!insight.read && <View style={styles.unreadDot} />}
            </View>
          </View>
          <Text style={styles.insightTitle}>{insight.title}</Text>
          <Text style={styles.insightDescription}>{insight.description}</Text>
          {insight.confidence && (
            <View style={styles.confidenceBar}>
              <View
                style={[
                  styles.confidenceFill,
                  { width: `${insight.confidence * 100}%`, backgroundColor: getInsightColor(insight.type) },
                ]}
              />
              <Text style={styles.confidenceText}>{(insight.confidence * 100).toFixed(0)}% confidence</Text>
            </View>
          )}
          {insight.actionable && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleInsightAction(insight)}
              disabled={draftingLeadId !== null}
              accessibilityRole="button"
              accessibilityLabel={`Take action on insight: ${insight.title}`}
            >
              <Text style={styles.actionButtonText}>
                {draftingLeadId !== null && insight.data?.leadId === draftingLeadId ? 'Drafting…' : 'Take Action →'}
              </Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>
      ))}

      {insights.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>🤖</Text>
          <Text style={styles.emptyStateText}>No AI insights yet</Text>
          <Text style={styles.emptyStateSubtext}>
            Insights will appear as you use the app and generate leads
          </Text>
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
  statsOverview: { flexDirection: 'row', padding: 16, gap: 12 },
  statCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  statLabel: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  addButton: { marginHorizontal: 16, marginBottom: 16, borderRadius: 12, overflow: 'hidden' },
  addButtonGradient: { paddingVertical: 14, alignItems: 'center' },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  formContainer: { padding: 16, backgroundColor: 'rgba(255,255,255,0.05)', marginHorizontal: 16, borderRadius: 16, marginBottom: 16 },
  input: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  submitButton: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  clearButton: { marginHorizontal: 16, marginBottom: 16, padding: 12, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12 },
  clearButtonText: { color: '#EF4444', fontSize: 14 },
  insightCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12, borderLeftWidth: 4 },
  unreadCard: { backgroundColor: 'rgba(124, 58, 237, 0.05)' },
  insightHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  insightIcon: { fontSize: 24, marginRight: 8 },
  insightMeta: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  insightType: { fontSize: 10, fontWeight: 'bold', color: '#9CA3AF', letterSpacing: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#7C3AED' },
  insightTitle: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  insightDescription: { fontSize: 14, color: '#9CA3AF', lineHeight: 20, marginBottom: 12 },
  confidenceBar: { height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, marginBottom: 8 },
  confidenceFill: { height: '100%', borderRadius: 2 },
  confidenceText: { fontSize: 11, color: '#6B7280', marginTop: 4 },
  actionButton: { backgroundColor: 'rgba(124, 58, 237, 0.2)', borderRadius: 8, padding: 10, alignItems: 'center' },
  actionButtonText: { color: '#A78BFA', fontSize: 14, fontWeight: 'bold' },
  emptyState: { alignItems: 'center', padding: 40 },
  emptyStateIcon: { fontSize: 48, marginBottom: 16 },
  emptyStateText: { fontSize: 18, color: '#fff', fontWeight: 'bold' },
  emptyStateSubtext: { fontSize: 14, color: '#6B7280', marginTop: 8, textAlign: 'center' },
  bottomPadding: { height: 100 },
});
