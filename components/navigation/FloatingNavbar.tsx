import { Feather } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated';
import { useAuth } from '../../contexts/AuthContext';
import { useLocale } from '../../contexts/LocaleContext';
import { useTheme } from '../../contexts/ThemeContext';

const navItems = [
  { labelKey: 'nav.tasks', href: '/(dashboard)/home', icon: 'check-square' },
  { labelKey: 'nav.deleted', href: '/(dashboard)/deleted', icon: 'trash-2' },
  { labelKey: 'nav.share', href: '/(dashboard)/share', icon: 'share-2' },
] as const;

const AnimatedView = Animated.createAnimatedComponent(View);

/**
 * FloatingNavbar provides routing shortcuts, theme/locale toggles, and account actions.
 */
export default function FloatingNavbar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user, handleSignOut, isLoading } = useAuth();
  const { t, locale, toggleLocale } = useLocale();
  const { theme, toggleMode, mode } = useTheme();

  const styles = useMemo(() => makeStyles(theme), [theme]);
  const pointerStyle = useMemo(
    () => (Platform.OS === 'web' ? ({ cursor: 'pointer' } as const) : null),
    []
  );

  const progress = useDerivedValue(() =>
    withTiming(open ? 1 : 0, { duration: 220 })
  );

  const dropdownStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      {
        scale: interpolate(
          progress.value,
          [0, 1],
          [0.94, 1],
          Extrapolation.CLAMP
        ),
      },
      {
        translateY: interpolate(
          progress.value,
          [0, 1],
          [-12, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotateZ: `${interpolate(progress.value, [0, 1], [0, 180])}deg`,
      },
    ],
  }));

  const handleNavigate = (href: string) => {
    router.push(href as any);
    setOpen(false);
  };

  const handleSignOutAndRedirect = async () => {
    setOpen(false);
    await handleSignOut();
    router.replace('/landing' as any);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.nav}>
        <Pressable
          style={[styles.logoButton, pointerStyle ?? {}]}
          onPress={() => handleNavigate('/(dashboard)/home')}
        >
          <Image
            source={require('../../assets/images/favicon.png')}
            style={styles.logo}
          />
        </Pressable>
        <View style={styles.rightContent}>
          <Pressable
            style={[styles.iconPill, pointerStyle ?? {}]}
            onPress={toggleMode}
          >
            <Feather
              name={mode === 'dark' ? 'sun' : 'moon'}
              size={16}
              color={theme.colors.text}
            />
            <Text style={styles.pillLabel}>{t('nav.theme')}</Text>
          </Pressable>
          <Pressable
            style={[styles.iconPill, pointerStyle ?? {}]}
            onPress={toggleLocale}
          >
            <Feather name="globe" size={16} color={theme.colors.text} />
            <Text style={styles.pillLabel}>{locale.toUpperCase()}</Text>
          </Pressable>

          <Pressable
            style={[styles.userChip, pointerStyle ?? {}]}
            onPress={() => setOpen((prev) => !prev)}
          >
            <Feather name="user" size={18} color={theme.colors.text} />
            <Text style={styles.userText}>
              {user?.username ?? t('nav.anon')}
            </Text>
            <AnimatedView style={iconStyle}>
              <Feather
                name={open ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={theme.colors.text}
              />
            </AnimatedView>
          </Pressable>
        </View>

        {open ? (
          <AnimatedView style={[styles.dropdown, dropdownStyle]}>
            <Text style={styles.dropdownHeading}>{t('app.title')}</Text>
            <View style={styles.links}>
              {navItems.map((item) => (
                <Pressable
                  key={item.href}
                  onPress={() => handleNavigate(item.href)}
                  style={[
                    styles.linkButton,
                    pathname === item.href && styles.linkActive,
                    pointerStyle ?? {},
                  ]}
                >
                  <Feather
                    name={item.icon}
                    size={18}
                    color={
                      pathname === item.href
                        ? theme.colors.text
                        : theme.colors.muted
                    }
                  />
                  <Text
                    style={[
                      styles.linkLabel,
                      pathname === item.href && styles.linkLabelActive,
                    ]}
                  >
                    {t(item.labelKey)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.dropdownActions}>
              <Pressable
                style={[styles.actionFilled, pointerStyle ?? {}]}
                disabled={isLoading}
                onPress={handleSignOutAndRedirect}
              >
                <Text style={styles.actionFilledText}>{t('nav.signOut')}</Text>
              </Pressable>
            </View>
          </AnimatedView>
        ) : null}
      </View>
    </View>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    wrapper: {
      position: 'absolute',
      top: 24,
      left: 20,
      right: 20,
      zIndex: 20,
    },
    nav: {
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.xl,
      paddingHorizontal: 14,
      paddingVertical: 8,
      backgroundColor: theme.colors.card,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      shadowColor: theme.colors.primary,
      shadowOpacity: theme.mode === 'dark' ? 0.2 : 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    logoButton: {
      width: 52,
      height: 52,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
    },
    logo: {
      width: 28,
      height: 28,
    },
    rightContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
    },
    userChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    userText: {
      fontWeight: '600',
      color: theme.colors.text,
    },
    dropdown: {
      position: 'absolute',
      right: 0,
      top: 70,
      width: 320,
      padding: 18,
      borderRadius: theme.radius.xl,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.card,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: theme.mode === 'dark' ? 0.25 : 0.16,
      shadowRadius: 20,
      elevation: 10,
      gap: 12,
    },
    dropdownHeading: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.text,
    },
    links: {
      gap: 10,
    },
    linkButton: {
      flexDirection: 'row',
      gap: 10,
      alignItems: 'center',
      padding: 10,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    linkActive: {
      backgroundColor: theme.colors.primaryMuted,
      borderColor: theme.colors.primary,
    },
    linkLabel: {
      fontWeight: '600',
      color: theme.colors.muted,
    },
    linkLabelActive: {
      color: theme.colors.text,
    },
    dropdownActions: {
      flexDirection: 'row',
      gap: 10,
    },
    actionFilled: {
      flex: 1,
      backgroundColor: theme.colors.danger,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: theme.colors.danger,
    },
    actionFilledText: {
      color: theme.colors.surface,
      fontWeight: '700',
    },
    iconPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    pillLabel: {
      fontWeight: '600',
      color: theme.colors.text,
    },
  });
