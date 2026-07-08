import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../store/useAppStore';
import { useIAP } from '../hooks/useIAP';

export function SettingsScreen() {
  const user = useAppStore((state) => state.user);
  const subscription = useAppStore((state) => state.subscription);
  const logout = useAppStore((state) => state.logout);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const { validatePromoCode, currentSubscription } = useIAP();
  const [promoCode, setPromoCode] = useState('');
  const [showPromoInput, setShowPromoInput] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handlePromoCode = () => {
    if (!promoCode.trim()) return;
    const result = validatePromoCode(promoCode.trim());
    if (result.valid) {
      Alert.alert('Success', result.message);
      setPromoCode('');
      setShowPromoInput(false);
    } else {
      Alert.alert('Invalid Code', result.message);
    }
  };

  const getTierName = (tier: string) => {
    switch (tier) {
      case 'free': return 'Free';
      case 'basic': return 'Basic';
      case 'pro': return 'Pro';
      case 'elite': return 'Elite';
      default: return tier;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'free': return '#6B7280';
      case 'basic': return '#0A84FF';
      case 'pro': return '#7C3AED';
      case 'elite': return '#F59E0B';
      default: return '#6B7280';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your account and preferences</Text>
      </LinearGradient>

      {/* Profile Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Guest User'}</Text>
            <Text style={styles.profileEmail}>{user?.email || 'No email set'}</Text>
          </View>
        </View>
      </View>

      {/* Subscription Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <View style={styles.subscriptionCard}>
          <View style={[styles.tierBadge, { backgroundColor: getTierColor(subscription?.tier || 'free') }]}>
            <Text style={styles.tierText}>
              {getTierName(subscription?.tier || 'free').toUpperCase()}
            </Text>
          </View>
          <Text style={styles.subscriptionStatus}>
            {subscription?.isMasterAccess
              ? '🔑 Master Access (Owner)'
              : subscription?.promoCode
              ? `🎁 Promo: ${subscription.promoCode}`
              : 'Active Subscription'}
          </Text>
          {subscription?.expiryDate && (
            <Text style={styles.expiryText}>
              Expires: {new Date(subscription.expiryDate).toLocaleDateString()}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.promoButton}
          onPress={() => setShowPromoInput(!showPromoInput)}
        >
          <Text style={styles.promoButtonText}>
            {showPromoInput ? 'Cancel' : '🎁 Enter Promo Code'}
          </Text>
        </TouchableOpacity>

        {showPromoInput && (
          <View style={styles.promoForm}>
            <TextInput
              style={styles.promoInput}
              placeholder="Enter promo code"
              placeholderTextColor="#6B7280"
              value={promoCode}
              onChangeText={setPromoCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.promoSubmit} onPress={handlePromoCode}>
              <Text style={styles.promoSubmitText}>Apply Code</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Preferences Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.preferenceItem}>
          <Text style={styles.preferenceLabel}>Dark Mode</Text>
          <Switch
            value={user?.darkMode ?? true}
            onValueChange={toggleDarkMode}
            trackColor={{ false: '#374151', true: '#7C3AED' }}
            thumbColor={user?.darkMode ? '#fff' : '#9CA3AF'}
          />
        </View>
        <View style={styles.preferenceItem}>
          <Text style={styles.preferenceLabel}>Language</Text>
          <TouchableOpacity
            style={styles.languageButton}
            onPress={() => {
              const languages = ['en', 'es', 'fr', 'de', 'zh'];
              const current = user?.preferredLanguage || 'en';
              const next = languages[(languages.indexOf(current) + 1) % languages.length];
              setLanguage(next);
            }}
          >
            <Text style={styles.languageText}>
              {(user?.preferredLanguage || 'en').toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* App Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Build</Text>
          <Text style={styles.infoValue}>2024.07.08</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Platform</Text>
          <Text style={styles.infoValue}>React Native + Expo</Text>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A1A' },
  header: { padding: 24, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 14, color: '#A78BFA', marginTop: 4 },
  section: { padding: 16, marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 12 },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#7C3AED', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  avatarText: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  profileEmail: { fontSize: 14, color: '#9CA3AF', marginTop: 4 },
  subscriptionCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, alignItems: 'center' },
  tierBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, marginBottom: 8 },
  tierText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  subscriptionStatus: { fontSize: 14, color: '#9CA3AF', marginBottom: 4 },
  expiryText: { fontSize: 12, color: '#6B7280' },
  promoButton: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12 },
  promoButtonText: { color: '#A78BFA', fontSize: 14, fontWeight: 'bold' },
  promoForm: { marginTop: 12 },
  promoInput: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  promoSubmit: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center' },
  promoSubmitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  preferenceItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, marginBottom: 8 },
  preferenceLabel: { fontSize: 16, color: '#fff' },
  languageButton: { backgroundColor: 'rgba(124, 58, 237, 0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  languageText: { color: '#A78BFA', fontWeight: 'bold' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  infoLabel: { fontSize: 14, color: '#9CA3AF' },
  infoValue: { fontSize: 14, color: '#fff' },
  logoutButton: { margin: 16, backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)' },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: 'bold' },
  bottomPadding: { height: 100 },
});
