import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth, useAlert } from '@/template';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useTheme } from '@/constants/theme';
import { Screen } from '@/components/layout/Screen';

export default function LoginScreen() {
  const { sendOTP, verifyOTPAndLogin, signInWithPassword, operationLoading } = useAuth();
  const { showAlert } = useAlert();
  const { colors, spacing, typography } = useTheme();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleSendOTP = async () => {
    if (!email) {
      showAlert('Ошибка', 'Введите email');
      return;
    }

    if (!password || password.length < 6) {
      showAlert('Ошибка', 'Пароль должен содержать минимум 6 символов');
      return;
    }

    if (password !== confirmPassword) {
      showAlert('Ошибка', 'Пароли не совпадают');
      return;
    }

    const { error } = await sendOTP(email);
    if (error) {
      showAlert('Ошибка', error);
      return;
    }

    setOtpSent(true);
    showAlert('Успешно', 'Код отправлен на ваш email');
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      showAlert('Ошибка', 'Введите код из email');
      return;
    }

    const { error } = await verifyOTPAndLogin(email, otp, { password });
    if (error) {
      showAlert('Ошибка', error);
      return;
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert('Ошибка', 'Заполните все поля');
      return;
    }

    const { error } = await signInWithPassword(email, password);
    if (error) {
      showAlert('Ошибка', error);
      return;
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.content, { paddingHorizontal: spacing.xl }]}>
          <View style={styles.header}>
            <Text style={[typography.h1, { color: colors.primary, textAlign: 'center' }]}>
              РядомСоМной
            </Text>
            <Text
              style={[
                typography.body,
                { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
              ]}
            >
              Находите интересные места поблизости
            </Text>
          </View>

          <View style={[styles.form, { marginTop: spacing.xxl }]}>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="example@mail.com"
              keyboardType="email-address"
              style={{ marginBottom: spacing.md }}
            />

            {mode === 'register' && !otpSent ? (
              <>
                <Input
                  label="Пароль"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Минимум 6 символов"
                  secureTextEntry
                  style={{ marginBottom: spacing.md }}
                />
                <Input
                  label="Подтвердите пароль"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Повторите пароль"
                  secureTextEntry
                  style={{ marginBottom: spacing.lg }}
                />
                <Button
                  title="Отправить код"
                  onPress={handleSendOTP}
                  loading={operationLoading}
                  style={{ marginBottom: spacing.md }}
                />
              </>
            ) : mode === 'register' && otpSent ? (
              <>
                <Input
                  label="Код из email"
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="000000"
                  keyboardType="numeric"
                  style={{ marginBottom: spacing.lg }}
                />
                <Button
                  title="Зарегистрироваться"
                  onPress={handleVerifyOTP}
                  loading={operationLoading}
                  style={{ marginBottom: spacing.md }}
                />
              </>
            ) : (
              <>
                <Input
                  label="Пароль"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Ваш пароль"
                  secureTextEntry
                  style={{ marginBottom: spacing.lg }}
                />
                <Button
                  title="Войти"
                  onPress={handleLogin}
                  loading={operationLoading}
                  style={{ marginBottom: spacing.md }}
                />
              </>
            )}

            <Button
              title={
                mode === 'login'
                  ? 'Нет аккаунта? Зарегистрируйтесь'
                  : 'Уже есть аккаунт? Войдите'
              }
              onPress={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setOtpSent(false);
                setOtp('');
              }}
              variant="outline"
              disabled={operationLoading}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
  },
  form: {
    width: '100%',
  },
});
