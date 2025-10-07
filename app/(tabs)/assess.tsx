import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/appStore';
import { lightTheme, darkTheme } from '@/constants/theme';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { calculateLoanEligibility, LoanInput } from '@/lib/loanEligibility';
import {
  DollarSign,
  TrendingDown,
  CreditCard,
  Target,
  Award,
  Briefcase,
  CheckCircle,
  XCircle,
  PieChart,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react-native';

export default function AssessScreen() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [formData, setFormData] = useState({
    monthlyIncome: '',
    monthlyExpenses: '',
    existingDebts: '',
    desiredLoanAmount: '',
    creditScore: '',
    employmentType: 'salaried',
  });

  const themeMode = useAppStore((state) => state.themeMode);
  const addAssessment = useAppStore((state) => state.addAssessment);
  const theme = themeMode === 'dark' ? darkTheme : lightTheme;

  const totalSteps = 5;

  const employmentTypes = [
    { value: 'salaried', label: 'Salaried' },
    { value: 'self-employed', label: 'Self-Employed' },
    { value: 'freelancer', label: 'Freelancer' },
    { value: 'business-owner', label: 'Business Owner' },
  ];

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return parseFloat(formData.monthlyIncome) > 0;
      case 2:
        return parseFloat(formData.monthlyExpenses) > 0;
      case 3:
        return parseFloat(formData.existingDebts) >= 0;
      case 4:
        return parseFloat(formData.desiredLoanAmount) > 0;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const input: LoanInput = {
        monthlyIncome: parseFloat(formData.monthlyIncome),
        monthlyExpenses: parseFloat(formData.monthlyExpenses),
        existingDebts: parseFloat(formData.existingDebts),
        desiredLoanAmount: parseFloat(formData.desiredLoanAmount),
        creditScore: formData.creditScore ? parseInt(formData.creditScore) : undefined,
        employmentType: formData.employmentType,
      };

      const eligibilityResult = calculateLoanEligibility(input);

      const { data, error } = await supabase
        .from('loan_assessments')
        .insert({
          monthly_income: input.monthlyIncome,
          monthly_expenses: input.monthlyExpenses,
          existing_debts: input.existingDebts,
          desired_loan_amount: input.desiredLoanAmount,
          credit_score: input.creditScore,
          employment_type: input.employmentType,
          is_eligible: eligibilityResult.isEligible,
          recommended_amount: eligibilityResult.recommendedAmount,
          debt_to_income_ratio: eligibilityResult.debtToIncomeRatio,
          ai_advice: eligibilityResult.aiAdvice,
        })
        .select()
        .single();

      if (error) throw error;

      const assessment = {
        id: data.id,
        ...input,
        ...eligibilityResult,
        createdAt: data.created_at,
      };

      addAssessment(assessment);
      setResult(eligibilityResult);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      monthlyIncome: '',
      monthlyExpenses: '',
      existingDebts: '',
      desiredLoanAmount: '',
      creditScore: '',
      employmentType: 'salaried',
    });
    setStep(1);
    setResult(null);
  };

  if (result) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Assessment Results</Text>
        </View>

        <Card style={styles.resultCard}>
          <View style={styles.resultHeader}>
            {result.isEligible ? (
              <CheckCircle size={64} color={theme.success} />
            ) : (
              <XCircle size={64} color={theme.error} />
            )}
            <Text
              style={[
                styles.resultStatus,
                { color: result.isEligible ? theme.success : theme.error },
              ]}>
              {result.isEligible ? 'Eligible!' : 'Not Eligible'}
            </Text>
          </View>

          <View style={styles.resultDetails}>
            <View style={styles.resultRow}>
              <View style={styles.resultItem}>
                <DollarSign size={24} color={theme.primary} />
                <Text style={[styles.resultLabel, { color: theme.textSecondary }]}>
                  Recommended Amount
                </Text>
                <Text style={[styles.resultValue, { color: theme.text }]}>
                  ${result.recommendedAmount.toLocaleString()}
                </Text>
              </View>

              <View style={styles.resultItem}>
                <PieChart size={24} color={theme.secondary} />
                <Text style={[styles.resultLabel, { color: theme.textSecondary }]}>
                  Debt-to-Income
                </Text>
                <Text style={[styles.resultValue, { color: theme.text }]}>
                  {result.debtToIncomeRatio}%
                </Text>
              </View>
            </View>

            <View style={[styles.adviceContainer, { backgroundColor: theme.surface }]}>
              <Text style={[styles.adviceTitle, { color: theme.text }]}>AI Advice</Text>
              <Text style={[styles.adviceText, { color: theme.textSecondary }]}>
                {result.aiAdvice}
              </Text>
            </View>
          </View>
        </Card>

        <Button title="Start New Assessment" onPress={resetForm} fullWidth />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Loan Assessment</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Step {step} of {totalSteps}
        </Text>
      </View>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${(step / totalSteps) * 100}%`, backgroundColor: theme.primary },
          ]}
        />
      </View>

      <Card style={styles.formCard}>
        {step === 1 && (
          <View style={styles.stepContent}>
            <DollarSign size={48} color={theme.primary} />
            <Text style={[styles.stepTitle, { color: theme.text }]}>Monthly Income</Text>
            <Text style={[styles.stepDescription, { color: theme.textSecondary }]}>
              Enter your total monthly income before taxes
            </Text>
            <Input
              label="Monthly Income ($)"
              value={formData.monthlyIncome}
              onChangeText={(text) => setFormData({ ...formData, monthlyIncome: text })}
              placeholder="5000"
              keyboardType="numeric"
            />
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <TrendingDown size={48} color={theme.error} />
            <Text style={[styles.stepTitle, { color: theme.text }]}>Monthly Expenses</Text>
            <Text style={[styles.stepDescription, { color: theme.textSecondary }]}>
              Include rent, utilities, groceries, and other regular expenses
            </Text>
            <Input
              label="Monthly Expenses ($)"
              value={formData.monthlyExpenses}
              onChangeText={(text) => setFormData({ ...formData, monthlyExpenses: text })}
              placeholder="3000"
              keyboardType="numeric"
            />
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <CreditCard size={48} color={theme.warning} />
            <Text style={[styles.stepTitle, { color: theme.text }]}>Existing Debts</Text>
            <Text style={[styles.stepDescription, { color: theme.textSecondary }]}>
              Total monthly payments for existing loans and credit cards
            </Text>
            <Input
              label="Existing Monthly Debt Payments ($)"
              value={formData.existingDebts}
              onChangeText={(text) => setFormData({ ...formData, existingDebts: text })}
              placeholder="500"
              keyboardType="numeric"
            />
          </View>
        )}

        {step === 4 && (
          <View style={styles.stepContent}>
            <Target size={48} color={theme.accent} />
            <Text style={[styles.stepTitle, { color: theme.text }]}>Desired Loan Amount</Text>
            <Text style={[styles.stepDescription, { color: theme.textSecondary }]}>
              How much do you want to borrow?
            </Text>
            <Input
              label="Desired Loan Amount ($)"
              value={formData.desiredLoanAmount}
              onChangeText={(text) => setFormData({ ...formData, desiredLoanAmount: text })}
              placeholder="10000"
              keyboardType="numeric"
            />
          </View>
        )}

        {step === 5 && (
          <View style={styles.stepContent}>
            <Briefcase size={48} color={theme.secondary} />
            <Text style={[styles.stepTitle, { color: theme.text }]}>
              Employment & Credit
            </Text>
            <Text style={[styles.stepDescription, { color: theme.textSecondary }]}>
              Select your employment type and credit score (optional)
            </Text>

            <View style={styles.employmentContainer}>
              {employmentTypes.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.employmentButton,
                    {
                      backgroundColor:
                        formData.employmentType === type.value ? theme.primary : theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => setFormData({ ...formData, employmentType: type.value })}>
                  <Text
                    style={[
                      styles.employmentText,
                      {
                        color:
                          formData.employmentType === type.value ? '#FFFFFF' : theme.text,
                      },
                    ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Input
              label="Credit Score (Optional)"
              value={formData.creditScore}
              onChangeText={(text) => setFormData({ ...formData, creditScore: text })}
              placeholder="700"
              keyboardType="numeric"
            />
          </View>
        )}
      </Card>

      <View style={styles.buttonContainer}>
        {step > 1 && (
          <Button
            title="Back"
            onPress={handleBack}
            variant="outline"
          />
        )}
        <Button
          title={step === totalSteps ? 'Calculate' : 'Next'}
          onPress={handleNext}
          disabled={!isStepValid()}
          loading={loading}
          fullWidth={step === 1}
        />
      </View>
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
    marginBottom: 20,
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
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginBottom: 24,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  formCard: {
    marginBottom: 24,
  },
  stepContent: {
    alignItems: 'center',
    gap: 12,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 20,
  },
  employmentContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  employmentButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  employmentText: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  resultCard: {
    marginBottom: 24,
  },
  resultHeader: {
    alignItems: 'center',
    marginBottom: 32,
    gap: 16,
  },
  resultStatus: {
    fontSize: 28,
    fontWeight: '700',
  },
  resultDetails: {
    gap: 24,
  },
  resultRow: {
    flexDirection: 'row',
    gap: 16,
  },
  resultItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  resultLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  resultValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  adviceContainer: {
    padding: 16,
    borderRadius: 12,
  },
  adviceTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  adviceText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
