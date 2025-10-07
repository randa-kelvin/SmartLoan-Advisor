import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAppStore } from '@/store/appStore';
import { lightTheme, darkTheme } from '@/constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
}: ButtonProps) {
  const themeMode = useAppStore((state) => state.themeMode);
  const theme = themeMode === 'dark' ? darkTheme : lightTheme;

  const getButtonStyle = () => {
    if (disabled) {
      return [
        styles.button,
        fullWidth && styles.fullWidth,
        { backgroundColor: theme.border, borderColor: theme.border },
      ];
    }

    switch (variant) {
      case 'primary':
        return [
          styles.button,
          fullWidth && styles.fullWidth,
          { backgroundColor: theme.primary, borderColor: theme.primary },
        ];
      case 'secondary':
        return [
          styles.button,
          fullWidth && styles.fullWidth,
          { backgroundColor: theme.secondary, borderColor: theme.secondary },
        ];
      case 'outline':
        return [
          styles.button,
          styles.outline,
          fullWidth && styles.fullWidth,
          {
            backgroundColor: 'transparent',
            borderColor: theme.primary,
          },
        ];
      default:
        return [
          styles.button,
          fullWidth && styles.fullWidth,
          { backgroundColor: theme.primary, borderColor: theme.primary },
        ];
    }
  };

  const getTextStyle = () => {
    if (disabled) {
      return [styles.text, { color: theme.textSecondary }];
    }
    if (variant === 'outline') {
      return [styles.text, { color: theme.primary }];
    }
    return [styles.text, { color: '#FFFFFF' }];
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}>
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? theme.primary : '#FFFFFF'} />
      ) : (
        <Text style={getTextStyle()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    minHeight: 56,
  },
  fullWidth: {
    width: '100%',
  },
  outline: {
    borderWidth: 2,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
