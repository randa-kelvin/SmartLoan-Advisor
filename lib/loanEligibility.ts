export interface LoanInput {
  monthlyIncome: number;
  monthlyExpenses: number;
  existingDebts: number;
  desiredLoanAmount: number;
  creditScore?: number;
  employmentType: string;
}

export interface LoanResult {
  isEligible: boolean;
  recommendedAmount: number;
  debtToIncomeRatio: number;
  aiAdvice: string;
}

export function calculateLoanEligibility(input: LoanInput): LoanResult {
  const {
    monthlyIncome,
    monthlyExpenses,
    existingDebts,
    desiredLoanAmount,
    creditScore = 650,
    employmentType,
  } = input;

  const disposableIncome = monthlyIncome - monthlyExpenses;
  const totalMonthlyDebt = existingDebts;
  const debtToIncomeRatio = ((totalMonthlyDebt + monthlyExpenses) / monthlyIncome) * 100;

  let isEligible = false;
  let recommendedAmount = 0;
  let aiAdvice = '';

  const minDisposableIncome = 300;
  const minCreditScore = 600;
  const maxDTIRatio = 43;

  if (disposableIncome < minDisposableIncome) {
    aiAdvice = `Your disposable income ($${disposableIncome.toFixed(2)}) is below the recommended minimum of $${minDisposableIncome}. Consider reducing your monthly expenses or increasing your income before applying for a loan.`;
  } else if (creditScore < minCreditScore) {
    aiAdvice = `Your credit score (${creditScore}) is below the minimum requirement of ${minCreditScore}. Focus on improving your credit score by paying bills on time and reducing existing debts. An increase of ${minCreditScore - creditScore} points could significantly improve your eligibility.`;
  } else if (debtToIncomeRatio > maxDTIRatio) {
    aiAdvice = `Your debt-to-income ratio (${debtToIncomeRatio.toFixed(1)}%) exceeds the maximum threshold of ${maxDTIRatio}%. Consider paying down existing debts before taking on additional loans.`;
  } else {
    isEligible = true;

    const monthlyPaymentCapacity = disposableIncome * 0.4;
    const loanTermMonths = 60;
    const interestRate = creditScore >= 750 ? 0.08 : creditScore >= 700 ? 0.10 : 0.12;

    const monthlyRate = interestRate / 12;
    const maxLoanAmount =
      monthlyPaymentCapacity *
      ((1 - Math.pow(1 + monthlyRate, -loanTermMonths)) / monthlyRate);

    recommendedAmount = Math.min(maxLoanAmount, desiredLoanAmount * 1.2);

    if (desiredLoanAmount <= recommendedAmount) {
      aiAdvice = `Great news! You qualify for a loan of up to $${recommendedAmount.toFixed(0)}. Your desired amount of $${desiredLoanAmount.toFixed(0)} is within your capacity. `;

      if (creditScore >= 750) {
        aiAdvice += `With your excellent credit score of ${creditScore}, you may qualify for interest rates as low as 8%.`;
      } else if (creditScore >= 700) {
        aiAdvice += `Your good credit score of ${creditScore} may qualify you for competitive interest rates around 10%.`;
      } else {
        aiAdvice += `Improving your credit score above 700 could help you secure better interest rates and save thousands over the life of the loan.`;
      }
    } else {
      aiAdvice = `Based on your financial profile, you qualify for a loan of up to $${recommendedAmount.toFixed(0)}. Your desired amount of $${desiredLoanAmount.toFixed(0)} exceeds this recommendation. Consider adjusting your loan amount or improving your debt-to-income ratio.`;
    }

    if (employmentType === 'self-employed') {
      aiAdvice += ` As a self-employed individual, having 2+ years of tax returns and stable income documentation will strengthen your application.`;
    }
  }

  return {
    isEligible,
    recommendedAmount: Math.round(recommendedAmount),
    debtToIncomeRatio: parseFloat(debtToIncomeRatio.toFixed(2)),
    aiAdvice,
  };
}

export function generateChatResponse(question: string, userAssessment?: LoanInput): string {
  const lowerQuestion = question.toLowerCase();

  if (lowerQuestion.includes('credit score')) {
    return `Your credit score is one of the most important factors in loan approval. A score above 750 is considered excellent and can get you the best interest rates (7-9%). A score between 700-750 is good (9-11% rates), while 650-700 is fair (11-14% rates). To improve your score: pay all bills on time, keep credit utilization below 30%, avoid opening too many new accounts, and regularly check your credit report for errors.`;
  }

  if (lowerQuestion.includes('improve') || lowerQuestion.includes('better')) {
    return `To improve your loan eligibility: 1) Increase your income through side jobs or career advancement. 2) Reduce monthly expenses by cutting unnecessary costs. 3) Pay down existing debts to improve your debt-to-income ratio. 4) Build your credit score by making timely payments. 5) Maintain stable employment history for at least 2 years. 6) Save for a larger down payment if applicable.`;
  }

  if (lowerQuestion.includes('afford') || lowerQuestion.includes('payment')) {
    if (userAssessment) {
      const disposable = userAssessment.monthlyIncome - userAssessment.monthlyExpenses;
      const safePayment = disposable * 0.3;
      return `Based on your income of $${userAssessment.monthlyIncome} and expenses of $${userAssessment.monthlyExpenses}, you have $${disposable.toFixed(2)} in disposable income. A safe monthly loan payment would be around $${safePayment.toFixed(2)} (30% of disposable income). This ensures you maintain financial flexibility for emergencies.`;
    }
    return `Generally, your total monthly debt payments (including the new loan) should not exceed 43% of your gross monthly income. A safer target is 30-35% to maintain financial flexibility.`;
  }

  if (lowerQuestion.includes('repayment') || lowerQuestion.includes('plan')) {
    return `Loan repayment plans typically range from 12 to 84 months. Shorter terms (12-36 months) mean higher monthly payments but less interest paid overall. Longer terms (48-84 months) reduce monthly payments but increase total interest. Choose based on your budget and financial goals. Consider making extra payments when possible to reduce interest costs.`;
  }

  if (lowerQuestion.includes('eligible') || lowerQuestion.includes('qualify')) {
    return `Loan eligibility depends on several factors: 1) Sufficient income to cover loan payments. 2) Credit score typically above 600. 3) Debt-to-income ratio below 43%. 4) Stable employment history. 5) Disposable income of at least $300/month after expenses. Complete the assessment form to get a personalized eligibility evaluation.`;
  }

  if (lowerQuestion.includes('document') || lowerQuestion.includes('need') || lowerQuestion.includes('require')) {
    return `Typically needed documents: 1) Government-issued ID. 2) Recent pay stubs (2-3 months) or tax returns if self-employed. 3) Bank statements (2-3 months). 4) Proof of address (utility bill, lease agreement). 5) Employment verification letter. 6) List of existing debts and monthly obligations. Having these ready speeds up the application process.`;
  }

  return `I'm your AI loan advisor. I can help you with questions about loan eligibility, credit scores, repayment plans, required documents, and improving your financial profile. Ask me specific questions like "How can I improve my credit score?" or "What monthly payment can I afford?" or complete an assessment to get personalized advice.`;
}
