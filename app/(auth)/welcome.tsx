import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useAuth } from '../../contexts/AuthContext';
import { useLocale } from '../../contexts/LocaleContext';
import { useTheme } from '../../contexts/ThemeContext';

const modes = [
  { key: 'login', labelKey: 'auth.title.login' },
  { key: 'signup', labelKey: 'auth.title.signup' },
] as const;

type Mode = (typeof modes)[number]['key'];

/**
 * Simple auth screen for sign in / sign up with keyboard avoidance.
 */
export default function WelcomeScreen() {
  const [mode, setMode] = useState<Mode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [hint, setHint] = useState('');
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { handleSignIn, handleSignUp, isLoading, error, status } = useAuth();
  const router = useRouter();
  const { t } = useLocale();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const pointerStyle =
    Platform.OS === 'web' ? ({ cursor: 'pointer' } as const) : null;
  const snapPoints = useMemo(() => ['55%', '90%'], []);

  useEffect(() => {
    setHint(t('auth.hint.default'));
    if (status === 'authenticated') {
      router.replace('/(dashboard)/home' as any);
    }
  }, [router, status, t]);

  const onSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setHint(t('auth.hint.missing'));
      return;
    }

    try {
      if (mode === 'login') {
        await handleSignIn(username.trim(), password.trim());
      } else {
        await handleSignUp(username.trim(), password.trim());
      }
      setUsername('');
      setPassword('');
      setHint(t('auth.hint.success'));
      router.replace('/(dashboard)/home' as any);
    } catch (err) {
      setHint(err instanceof Error ? err.message : t('neon.message.error'));
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: 'rgba(0,0,0,0.35)' }]}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Pressable style={styles.backdrop} onPress={() => router.replace('/landing' as any)} />
      <BottomSheet
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        index={0}
        enablePanDownToClose
        onClose={() => router.replace('/landing' as any)}
        handleIndicatorStyle={{ backgroundColor: theme.colors.muted }}
        backgroundStyle={{ backgroundColor: theme.colors.card }}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
      >
        <BottomSheetView style={{ flex: 1 }}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
          >
            <ScrollView
              contentContainerStyle={[
                styles.scroll,
                { paddingBottom: theme.spacing.lg + insets.bottom + 10 },
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
            >
              <Pressable
                onPress={() => router.replace('/landing' as any)}
                style={[styles.closeButton, pointerStyle ?? {}]}
                accessibilityLabel="Close auth"
              >
                <Feather name="x" size={20} color={theme.colors.text} />
              </Pressable>

              <Image
                source={require('../../assets/images/favicon.png')}
                style={styles.logo}
              />

              <View style={styles.heroCard}>
                <Text style={styles.kicker}>{t('app.title')} — mobile</Text>
                <Text style={styles.title}>{t('hero.title')}</Text>
                <Text style={styles.subtitle}>{t('hero.body')}</Text>

                <View style={styles.modeSwitch}>
                  {modes.map((item) => (
                    <Pressable
                      key={item.key}
                      onPress={() => setMode(item.key)}
                      style={[
                        styles.modeButton,
                        mode === item.key && styles.modeButtonActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.modeLabel,
                          mode === item.key && styles.modeLabelActive,
                        ]}
                      >
                        {t(item.labelKey)}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>{t('auth.username')}</Text>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    placeholder={t('auth.username')}
                    placeholderTextColor={theme.colors.muted}
                    style={[styles.input, styles.inputSpaced]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>{t('auth.password')}</Text>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholder="••••••••"
                    placeholderTextColor={theme.colors.muted}
                    style={[styles.input, styles.inputSpaced]}
                  />
                </View>

                <Pressable
                  onPress={onSubmit}
                  disabled={isLoading}
                  style={[styles.submit, isLoading && styles.disabled]}
                >
                  {isLoading ? (
                    <ActivityIndicator color={theme.colors.primaryOn} />
                  ) : (
                    <Text style={styles.submitText}>
                      {mode === 'login'
                        ? t('auth.submit.login')
                        : t('auth.submit.signup')}
                    </Text>
                  )}
                </Pressable>

                <Text style={styles.hint}>{error ?? hint}</Text>

                <View style={styles.perks}>
                  <Text style={styles.perksTitle}>{t('perks.title')}</Text>
                  <Text style={styles.perkItem}>• {t('perks.item1')}</Text>
                  <Text style={styles.perkItem}>• {t('perks.item2')}</Text>
                  <Text style={styles.perkItem}>• {t('perks.item3')}</Text>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </BottomSheetView>
      </BottomSheet>
    </SafeAreaView>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    scroll: {
      flexGrow: 1,
      alignItems: 'center',
      paddingHorizontal: theme.spacing.lg,
      paddingTop: 80,
      backgroundColor: theme.colors.background,
      gap: theme.spacing.md,
    },
    logo: {
      width: 80,
      height: 80,
      marginBottom: 20,
    },
    closeButton: {
      alignSelf: 'flex-end',
      width: 36,
      height: 36,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      marginBottom: 10,
    },
    heroCard: {
      width: '100%',
      maxWidth: 540,
      backgroundColor: theme.colors.card,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: theme.spacing.md,
      shadowColor: theme.colors.primary,
      shadowOpacity: theme.mode === 'dark' ? 0.2 : 0.1,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 12 },
    },
    kicker: {
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: theme.colors.muted,
      fontWeight: '600',
      fontSize: 13,
    },
    title: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: 15,
      color: theme.colors.muted,
      lineHeight: 22,
    },
    modeSwitch: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surfaceAlt,
      borderRadius: theme.radius.lg,
      padding: 4,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    modeButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: theme.radius.md,
      alignItems: 'center',
    },
    modeButtonActive: {
      backgroundColor: theme.colors.primaryMuted,
    },
    modeLabel: {
      fontWeight: '600',
      color: theme.colors.muted,
    },
    modeLabelActive: {
      color: theme.colors.text,
    },
    field: {
      gap: 6,
    },
    label: {
      fontSize: 12,
      color: theme.colors.muted,
      textTransform: 'uppercase',
      fontWeight: '700',
      letterSpacing: 0.8,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.lg,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      backgroundColor: theme.colors.surface,
      color: theme.colors.text,
    },
    inputSpaced: {
      marginBottom: 10,
    },
    submit: {
      marginTop: 12,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.lg,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    submitText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.primaryOn,
    },
    disabled: {
      opacity: 0.6,
    },
    hint: {
      fontSize: 13,
      color: theme.colors.muted,
    },
    perks: {
      marginTop: 10,
      gap: 6,
    },
    perksTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.text,
    },
    perkItem: {
      color: theme.colors.muted,
      fontSize: 13,
    },
  });
