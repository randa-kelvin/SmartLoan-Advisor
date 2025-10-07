/*
  # SmartLoan Advisor Database Schema

  ## Overview
  Creates the database structure for the SmartLoan Advisor app to store user profiles,
  loan assessments, and chat history.

  ## Tables Created

  ### 1. `user_profiles`
  Stores user profile information and preferences
  - `id` (uuid, primary key) - Unique identifier for each user
  - `user_id` (uuid, foreign key) - References auth.users
  - `full_name` (text) - User's full name
  - `email` (text) - User's email address
  - `employment_type` (text) - Type of employment (salaried, self-employed, etc.)
  - `theme_preference` (text) - UI theme preference (light/dark)
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `loan_assessments`
  Stores individual loan eligibility assessments
  - `id` (uuid, primary key) - Unique identifier for each assessment
  - `user_id` (uuid, foreign key) - References auth.users
  - `monthly_income` (decimal) - User's monthly income
  - `monthly_expenses` (decimal) - User's monthly expenses
  - `existing_debts` (decimal) - Total existing loan debts
  - `desired_loan_amount` (decimal) - Amount user wants to borrow
  - `credit_score` (integer) - User's credit score (optional)
  - `employment_type` (text) - Employment status
  - `is_eligible` (boolean) - Eligibility determination result
  - `recommended_amount` (decimal) - AI-recommended loan amount
  - `debt_to_income_ratio` (decimal) - Calculated DTI ratio
  - `ai_advice` (text) - Personalized advice from AI engine
  - `created_at` (timestamptz) - Assessment creation timestamp

  ### 3. `chat_messages`
  Stores chat conversation history with AI assistant
  - `id` (uuid, primary key) - Unique identifier for each message
  - `user_id` (uuid, foreign key) - References auth.users
  - `assessment_id` (uuid, foreign key) - Related assessment (optional)
  - `message` (text) - User's message
  - `response` (text) - AI assistant's response
  - `created_at` (timestamptz) - Message timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access their own data
  - Authenticated access required for all operations

  ## Indexes
  - Indexes on user_id columns for faster queries
  - Index on created_at for sorting assessments

  ## Notes
  1. All monetary values stored as decimal for precision
  2. Timestamps use timezone-aware types
  3. Credit score is optional (can be null)
  4. Default values set for boolean and timestamp fields
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  email text DEFAULT '',
  employment_type text DEFAULT 'salaried',
  theme_preference text DEFAULT 'light',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create loan_assessments table
CREATE TABLE IF NOT EXISTS loan_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  monthly_income decimal(12, 2) DEFAULT 0,
  monthly_expenses decimal(12, 2) DEFAULT 0,
  existing_debts decimal(12, 2) DEFAULT 0,
  desired_loan_amount decimal(12, 2) DEFAULT 0,
  credit_score integer,
  employment_type text DEFAULT 'salaried',
  is_eligible boolean DEFAULT false,
  recommended_amount decimal(12, 2) DEFAULT 0,
  debt_to_income_ratio decimal(5, 2) DEFAULT 0,
  ai_advice text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_id uuid REFERENCES loan_assessments(id) ON DELETE SET NULL,
  message text NOT NULL,
  response text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_loan_assessments_user_id ON loan_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_loan_assessments_created_at ON loan_assessments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_assessment_id ON chat_messages(assessment_id);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile"
  ON user_profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for loan_assessments
CREATE POLICY "Users can view own assessments"
  ON loan_assessments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments"
  ON loan_assessments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assessments"
  ON loan_assessments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own assessments"
  ON loan_assessments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for chat_messages
CREATE POLICY "Users can view own messages"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own messages"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own messages"
  ON chat_messages FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);