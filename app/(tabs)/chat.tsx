import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
} from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/appStore';
import { lightTheme, darkTheme } from '@/constants/theme';
import { generateChatResponse } from '@/lib/loanEligibility';
import { Send, Bot, User } from 'lucide-react-native';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm your AI loan advisor. I can help you with questions about loan eligibility, credit scores, repayment plans, and more. What would you like to know?",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const themeMode = useAppStore((state) => state.themeMode);
  const currentAssessment = useAppStore((state) => state.currentAssessment);
  const theme = themeMode === 'dark' ? darkTheme : lightTheme;

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateChatResponse(
        userMessage.text,
        currentAssessment
          ? {
              monthlyIncome: currentAssessment.monthlyIncome,
              monthlyExpenses: currentAssessment.monthlyExpenses,
              existingDebts: currentAssessment.existingDebts,
              desiredLoanAmount: currentAssessment.desiredLoanAmount,
              creditScore: currentAssessment.creditScore,
              employmentType: currentAssessment.employmentType,
            }
          : undefined
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsTyping(false);

      saveMessage(userMessage.text, aiMessage.text);
    }, 1000);
  };

  const saveMessage = async (userMsg: string, aiResponse: string) => {
    try {
      await supabase.from('chat_messages').insert({
        message: userMsg,
        response: aiResponse,
        assessment_id: currentAssessment?.id || null,
      });
    } catch (error) {
      console.error('Error saving message:', error);
    }
  };

  const quickQuestions = [
    'How can I improve my credit score?',
    'What monthly payment can I afford?',
    'What documents do I need?',
    'Am I eligible for a loan?',
  ];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Bot size={32} color={theme.primary} />
          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>AI Loan Advisor</Text>
            <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              Ask me anything about loans
            </Text>
          </View>
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}>
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageWrapper,
                message.isUser ? styles.userMessageWrapper : styles.aiMessageWrapper,
              ]}>
              <View
                style={[
                  styles.avatarContainer,
                  { backgroundColor: message.isUser ? theme.primary : theme.secondary },
                ]}>
                {message.isUser ? (
                  <User size={20} color="#FFFFFF" />
                ) : (
                  <Bot size={20} color="#FFFFFF" />
                )}
              </View>
              <View
                style={[
                  styles.messageBubble,
                  message.isUser
                    ? { backgroundColor: theme.primary }
                    : { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <Text
                  style={[
                    styles.messageText,
                    { color: message.isUser ? '#FFFFFF' : theme.text },
                  ]}>
                  {message.text}
                </Text>
              </View>
            </View>
          ))}

          {isTyping && (
            <View style={[styles.messageWrapper, styles.aiMessageWrapper]}>
              <View style={[styles.avatarContainer, { backgroundColor: theme.secondary }]}>
                <Bot size={20} color="#FFFFFF" />
              </View>
              <View
                style={[
                  styles.messageBubble,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}>
                <View style={styles.typingIndicator}>
                  <View style={[styles.typingDot, { backgroundColor: theme.textSecondary }]} />
                  <View style={[styles.typingDot, { backgroundColor: theme.textSecondary }]} />
                  <View style={[styles.typingDot, { backgroundColor: theme.textSecondary }]} />
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {messages.length === 1 && (
          <View style={styles.quickQuestionsContainer}>
            <Text style={[styles.quickQuestionsTitle, { color: theme.textSecondary }]}>
              Quick Questions:
            </Text>
            <View style={styles.quickQuestions}>
              {quickQuestions.map((question, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.quickQuestionButton,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                  onPress={() => {
                    setInputText(question);
                  }}>
                  <Text style={[styles.quickQuestionText, { color: theme.text }]}>
                    {question}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View
          style={[
            styles.inputContainer,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
            ]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask me anything..."
            placeholderTextColor={theme.textSecondary}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              {
                backgroundColor: inputText.trim() ? theme.primary : theme.border,
              },
            ]}
            onPress={handleSend}
            disabled={!inputText.trim() || isTyping}>
            <Send size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    gap: 16,
    borderBottomWidth: 1,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    gap: 16,
  },
  messageWrapper: {
    flexDirection: 'row',
    gap: 12,
    maxWidth: '85%',
  },
  userMessageWrapper: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  aiMessageWrapper: {
    alignSelf: 'flex-start',
  },
  avatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageBubble: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  typingIndicator: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  quickQuestionsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  quickQuestionsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  quickQuestions: {
    gap: 8,
  },
  quickQuestionButton: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickQuestionText: {
    fontSize: 13,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
