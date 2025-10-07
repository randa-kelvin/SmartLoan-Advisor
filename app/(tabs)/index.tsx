import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/appStore';
import { lightTheme, darkTheme } from '@/constants/theme';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import {
  TrendingUp,
  DollarSign,
  CheckCircle,
  XCircle,
  ArrowRight,
  Lightbulb,
  Calculator,
  MessageCircle,
} from 'lucide-react-native';

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const themeMode = useAppStore((state) => state.themeMode);
  const session = useAppStore((state) => state.session);
  const assessments = useAppStore((state) => state.assessments);
  const setAssessments = useAppStore((state) => state.setAssessments);
  const theme = themeMode === 'dark' ? darkTheme : lightTheme;

  useEffect(() => {
    fetchAssessments();
  }, [session]);

  const fetchAssessments = async () => {
    try {
      const { data, error } = await supabase
        .from('loan_assessments')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;

      if (data) {
        const formattedData = data.map((item: any) => ({
          id: item.id,
          monthlyIncome: parseFloat(item.monthly_income),
          monthlyExpenses: parseFloat(item.monthly_expenses),
          existingDebts: parseFloat(item.existing_debts),
          desiredLoanAmount: parseFloat(item.desired_loan_amount),
          creditScore: item.credit_score,
          employmentType: item.employment_type,
          isEligible: item.is_eligible,
          recommendedAmount: parseFloat(item.recommended_amount),
          debtToIncomeRatio: parseFloat(item.debt_to_income_ratio),
          aiAdvice: item.ai_advice,
          createdAt: item.created_at,
        }));
        setAssessments(formattedData);
      }
    } catch (error) {
      console.error('Error fetching assessments:', error);
    } finally {
      setLoading(false);
    }
  };

  const latestAssessment = assessments[0];

  const tips = [
    {
      icon: <TrendingUp size={24} color={theme.success} />,
      title: 'Improve Credit Score',
      description: 'A higher credit score can increase your loan eligibility by up to 30%',
    },
    {
      icon: <DollarSign size={24} color={theme.primary} />,
      title: 'Reduce Debt',
      description: 'Lower debt-to-income ratio improves approval chances significantly',
    },
    {
      icon: <Lightbulb size={24} color={theme.warning} />,
      title: 'Build Emergency Fund',
      description: 'Having 3-6 months of expenses saved shows financial stability',
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>SmartLoan Advisor</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Your AI-Powered Loan Assistant
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <>
          {latestAssessment ? (
            <Card style={styles.assessmentCard}>
              <View style={styles.assessmentHeader}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>
                  Latest Assessment
                </Text>
                {latestAssessment.isEligible ? (
                  <CheckCircle size={24} color={theme.success} />
                ) : (
                  <XCircle size={24} color={theme.error} />
                )}
              </View>

              <View style={styles.statusContainer}>
                <Text
                  style={[
                    styles.statusText,
                    {
                      color: latestAssessment.isEligible ? theme.success : theme.error,
                    },
                  ]}>
                  {latestAssessment.isEligible ? 'Eligible' : 'Not Eligible'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Recommended Amount
                </Text>
                <Text style={[styles.value, { color: theme.text }]}>
                  ${latestAssessment.recommendedAmount.toLocaleString()}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Debt-to-Income Ratio
                </Text>
                <Text style={[styles.value, { color: theme.text }]}>
                  {latestAssessment.debtToIncomeRatio}%
                </Text>
              </View>

              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => router.push('/assess')}>
                <Text style={[styles.viewButtonText, { color: theme.primary }]}>
                  View Details
                </Text>
                <ArrowRight size={16} color={theme.primary} />
              </TouchableOpacity>
            </Card>
          ) : (
            <Card style={styles.emptyCard}>
              <Calculator size={48} color={theme.textSecondary} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No Assessments Yet
              </Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                Start your first loan eligibility assessment to get personalized recommendations
              </Text>
              <Button
                title="Start Assessment"
                onPress={() => router.push('/assess')}
                fullWidth
              />
            </Card>
          )}

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity
                style={[
                  styles.actionCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
                onPress={() => router.push('/assess')}>
                <Calculator size={32} color={theme.primary} />
                <Text style={[styles.actionText, { color: theme.text }]}>
                  New Assessment
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
                onPress={() => router.push('/chat')}>
                <MessageCircle size={32} color={theme.secondary} />
                <Text style={[styles.actionText, { color: theme.text }]}>Ask AI</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Financial Tips</Text>
            {tips.map((tip, index) => (
              <Card key={index} style={styles.tipCard}>
                <View style={styles.tipContent}>
                  <View style={styles.tipIcon}>{tip.icon}</View>
                  <View style={styles.tipText}>
                    <Text style={[styles.tipTitle, { color: theme.text }]}>{tip.title}</Text>
                    <Text style={[styles.tipDescription, { color: theme.textSecondary }]}>
                      {tip.description}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
    marginTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
  },
  assessmentCard: {
    marginBottom: 24,
  },
  assessmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  statusContainer: {
    marginBottom: 16,
  },
  statusText: {
    fontSize: 20,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 4,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 40,
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  actionCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tipCard: {
    marginBottom: 12,
  },
  tipContent: {
    flexDirection: 'row',
    gap: 16,
  },
  tipIcon: {
    marginTop: 2,
  },
  tipText: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
});
