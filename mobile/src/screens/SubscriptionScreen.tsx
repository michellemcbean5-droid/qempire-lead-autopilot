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
import { useAppStore } from '../store/useAppStore';
import { useIAP } from '../hooks/useIAP';

interface SubscriptionScreenProps {
  onSelectFree: () => void;
  onPurchase: (sku: string) => void;
}

export function SubscriptionScreen({ onSelectFree, onPurchase }: SubscriptionScreenProps) {
  const { subscriptions, loading, validatePromoCode } = useIAP();
  const [promoCode, setPromoCode] = useState('');
  const [showPromo, setShowPromo] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const tiers = [
    {
      id: 'free',
      name: 'Free',
      price: 'Free',
      description: 'Get started with lead generation',
      color: '#6B7280',
      features: [
        'Up to 100 leads',
        '3 campaigns',
        'Basic analytics',
        'Manual lead entry',
        'Community support',
        'Ad-supported',
      ],
      cta: 'Start Free',
      popular: false,
    },
    {
      id: 'basic',
      name: 'Basic',
      price: '$29.99/mo',
      description: 'For growing businesses',
      color: '#0A84FF',
      features: [
        'Up to 500 leads',
        '10 campaigns',
        'Advanced analytics',
        'AI lead scoring',
        'Website audits',
        'Team collaboration (5)',
        'Priority email support',
        'No ads',
      ],
      cta: 'Get Basic',
      popular: true,
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$79.99/mo',
      description: 'For scaling teams',
      color: '#7C3AED',
      features: [
        'Up to 5,000 leads',
        '50 campaigns',
        'AI-powered insights',
        'Custom integrations',
        'Advanced competitor tracking',
        'Team collaboration (20)',
        'API access (limited)',
        'Data export',
        'Dedicated support',
      ],
      cta: 'Get Pro',
      popular: false,
    },
    {
      id: 'elite',
      name: 'Elite',
      price: '$199.99/mo',
      description: 'Enterprise-grade automation',
      color: '#F59E0B',
      features: [
        'Unlimited leads',
        'Unlimited campaigns',
        'Full AI automation suite',
        'White-label options',
        'Full API access',
        'Unlimited team members',
        'Custom AI training',
        'Dedicated account manager',
        'SLA guarantee',
      ],
      cta: 'Get Elite',
      popular: false,
    },
  ];

  const handleSelectTier = (tier: typeof tiers[0]) => {
    if (tier.id === 'free') {
      onSelectFree();
      return;
    }

    const sub = subscriptions.find((s) => s.productId?.includes(tier.id));
    if (sub?.productId) {
      onPurchase(sub.productId);
    } else {
      Alert.alert('Coming Soon', 'This subscription tier will be available soon.');
    }
  };

  const handlePromoCode = () => {
    if (!promoCode.trim()) return;
    const result = validatePromoCode(promoCode.trim());
    if (result.valid) {
      Alert.alert('Success', result.message);
      setPromoCode('');
      setShowPromo(false);
    } else {
      Alert.alert('Invalid Code', result.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#0A0A1A', '#1A1A3E']} style={styles.header}>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>Unlock the full power of AI lead generation</Text>
      </LinearGradient>

      <View style={styles.tiersContainer}>
        {tiers.map((tier) => (
          <TouchableOpacity
            key={tier.id}
            style={[
              styles.tierCard,
              selectedTier === tier.id && { borderColor: tier.color, borderWidth: 2 },
              tier.popular && styles.popularCard,
            ]}
            onPress={() => setSelectedTier(tier.id)}
          >
            {tier.popular && (
              <View style={[styles.popularBadge, { backgroundColor: tier.color }]}>
                <Text style={styles.popularText}>MOST POPULAR</Text>
              </View>
            )}
            <View style={[styles.tierIcon, { backgroundColor: tier.color }]}>
              <Text style={styles.tierIconText}>{tier.name[0]}</Text>
            </View>
            <Text style={styles.tierName}>{tier.name}</Text>
            <Text style={[styles.tierPrice, { color: tier.color }]}>{tier.price}</Text>
            <Text style={styles.tierDescription}>{tier.description}</Text>

            <View style={styles.featuresList}>
              {tier.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Text style={styles.featureCheck}>✓</Text>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: tier.color }]}
              onPress={() => handleSelectTier(tier)}
              disabled={loading}
            >
              <Text style={styles.ctaText}>
                {loading ? 'Loading...' : tier.cta}
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.promoButton}
        onPress={() => setShowPromo(!showPromo)}
      >
        <Text style={styles.promoButtonText}>
          {showPromo ? 'Cancel' : '🎁 Have a promo code?'}
        </Text>
      </TouchableOpacity>

      {showPromo && (
        <View style={styles.promoForm}>
          <TextInput
            style={styles.promoInput}
            placeholder="Enter promo code"
            placeholderTextColor="#6B7280"
            value={promoCode}
            onChangeText={setPromoCode}
            autoCapitalize="characters"
            accessibilityLabel="Promo code"
            returnKeyType="done"
            onSubmitEditing={handlePromoCode}
          />
          <TouchableOpacity style={styles.promoSubmit} onPress={handlePromoCode}>
            <Text style={styles.promoSubmitText}>Apply Code</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.guarantee}>
        <Text style={styles.guaranteeText}>✓ 14-day money-back guarantee</Text>
        <Text style={styles.guaranteeText}>✓ Cancel anytime</Text>
        <Text style={styles.guaranteeText}>✓ No credit card required for Free tier</Text>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A1A' },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#A78BFA', marginTop: 8, textAlign: 'center' },
  tiersContainer: { padding: 16 },
  tierCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  popularCard: { borderColor: '#0A84FF', borderWidth: 2 },
  popularBadge: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginBottom: 12 },
  popularText: { color: '#fff', fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  tierIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  tierIconText: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  tierName: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  tierPrice: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
  tierDescription: { fontSize: 14, color: '#9CA3AF', marginBottom: 16 },
  featuresList: { marginBottom: 16 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  featureCheck: { color: '#10B981', marginRight: 8, fontSize: 14 },
  featureText: { color: '#D1D5DB', fontSize: 14, flex: 1 },
  ctaButton: { borderRadius: 12, padding: 14, alignItems: 'center' },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  promoButton: { marginHorizontal: 16, marginBottom: 16, padding: 14, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12 },
  promoButtonText: { color: '#A78BFA', fontSize: 14 },
  promoForm: { marginHorizontal: 16, marginBottom: 16 },
  promoInput: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, padding: 14, color: '#fff', fontSize: 16, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  promoSubmit: { backgroundColor: '#7C3AED', borderRadius: 12, padding: 14, alignItems: 'center' },
  promoSubmitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  guarantee: { padding: 16, alignItems: 'center' },
  guaranteeText: { color: '#6B7280', fontSize: 12, marginBottom: 4 },
  bottomPadding: { height: 40 },
});
