import {
  PropsWithChildren,
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';

type Locale = 'en' | 'tr';

const translations: Record<Locale, Record<string, string>> = {
  en: {
    'app.title': 'todoOverhaul',
    'nav.tasks': 'Tasks',
    'nav.deleted': 'Trash',
    'nav.share': 'Share',
    'nav.sync': 'Sync',
    'nav.signOut': 'Sign out',
    'nav.anon': 'guest',
    'nav.theme': 'Theme',
    'nav.language': 'Language',
    'landing.preTitle': 'Welcome',
    'landing.title': 'Create your next task',
    'landing.subtitle':
      'Guest tasks stay local. Sign up to sync with Neon and unlock soft delete and sharing.',
    'landing.cta.auth': 'Sign up / Sign in',
    'landing.cta.dashboard': 'Go to dashboard',
    'landing.cta.guest': 'Continue as guest',
    'landing.localTitle': 'Guest task list',
    'landing.guestHint':
      'Guest tasks are saved on this device (cookies / SecureStore). Sign in anytime to sync them.',
    'landing.inputPlaceholder': 'Task title',
    'landing.addLocal': 'Save task locally',
    'landing.empty': 'No tasks yet. Add one below to keep it on this device.',
    'landing.meta.title': 'StickerSmash — Expo + Neon todos',
    'landing.meta.description':
      'Manage tasks with Neon-backed storage, soft delete, and sharing across web and mobile.',
    'auth.title.login': 'Sign in',
    'auth.title.signup': 'Sign up',
    'auth.username': 'Username',
    'auth.password': 'Password',
    'auth.submit.login': 'Sign in',
    'auth.submit.signup': 'Sign up',
    'auth.hint.default': 'Neon-connected mobile experience.',
    'auth.hint.missing': 'Username and password are required.',
    'auth.hint.success': 'Welcome! You can manage your tasks now.',
    'perks.title': 'Membership perks',
    'perks.item1': 'Persistent Neon storage with soft delete history.',
    'perks.item2': 'Guest data is local only; sign in to sync across devices.',
    'perks.item3': 'Sharing, categories, and restore are unlocked for members.',
    'hero.kicker': 'todoOverhaul',
    'hero.title': 'Agency-grade task flow',
    'hero.body':
      'Navbar, dropdowns, and Neon connectivity rebuilt with Expo Router. Categories, scroll animations, and promo slots are ready.',
    'neon.title': 'Neon connection test',
    'neon.button': 'Run test',
    'neon.message.idle': 'Tap the button to test Neon connectivity.',
    'neon.message.loading': 'Connecting...',
    'neon.message.success': 'Connection succeeded! {count} records found.',
    'neon.message.error': 'Connection failed. Check URL or permissions.',
    'todos.heading': 'Tasks',
    'todos.empty': 'No tasks in this category yet. Create a new one.',
    'todos.share': 'Share',
    'todos.delete': 'Trash',
    'todos.restore': 'Restore',
    'todos.deletedEmpty': 'No deleted tasks.',
    'deleted.description':
      'Soft-deleted tasks wait here before permanent removal. Restore them anytime from Neon.',
    'share.title': 'Shares',
    'share.subtitle': 'Share Neon-generated codes with friends.',
    'share.empty': 'No shared tasks yet. Share one from the list.',
    'composer.heading': 'Welcome',
    'composer.tagline': 'Create and plan your next task.',
    'composer.titlePlaceholder': 'Task title',
    'composer.descPlaceholder': 'Details / notes to share',
    'composer.categoryLabel': 'Category',
    'composer.submit': 'Save task',
    'composer.saving': 'Sending...',
    'filter.label': 'Filter by category',
    'filter.all': 'All',
    'filter.short': 'Short',
    'filter.medium': 'Medium',
    'filter.long': 'Long',
    'filter.urgent': 'Urgent',
    'category.short': 'Short',
    'category.medium': 'Medium',
    'category.long': 'Long',
    'category.urgent': 'Urgent',
    'deleted.title': 'Deleted tasks',
    'share.copy': 'Copy',
    'ad.label': 'Ad spot',
    'ad.title': 'Promote your next drop',
    'ad.copy':
      'Reserve this space for future campaigns. Layouts are responsive for both web and native screens.',
  },
  tr: {
    'app.title': 'todoOverhaul',
    'nav.tasks': 'Görevler',
    'nav.deleted': 'Silinenler',
    'nav.share': 'Paylaş',
    'nav.sync': 'Senkronize et',
    'nav.signOut': 'Çıkış yap',
    'nav.anon': 'misafir',
    'nav.theme': 'Tema',
    'nav.language': 'Dil',
    'landing.preTitle': 'Hoş geldin',
    'landing.title': 'Hemen görev ekle',
    'landing.subtitle':
      'Misafir görevler cihazda kalır. Neon ile oturum açıp soft delete ve paylaşımı açabilirsin.',
    'landing.cta.auth': 'Üye ol / Giriş yap',
    'landing.cta.dashboard': 'Kontrol paneline git',
    'landing.cta.guest': 'Misafir olarak devam et',
    'landing.localTitle': 'Misafir görev listesi',
    'landing.guestHint':
      'Misafir görevler bu cihazda saklanır (cookie / SecureStore). Giriş yaptığında senkron olur.',
    'landing.inputPlaceholder': 'Görev başlığı',
    'landing.addLocal': 'Görevi cihazda sakla',
    'landing.empty': 'Henüz görev yok. Aşağıdan ekleyip cihazında tutabilirsin.',
    'landing.meta.title': 'StickerSmash — Expo + Neon görevler',
    'landing.meta.description':
      'Neon destekli kalıcı görevler, soft delete ve paylaşım; web ve mobilde.',
    'auth.title.login': 'Giriş yap',
    'auth.title.signup': 'Üye ol',
    'auth.username': 'Kullanıcı adı',
    'auth.password': 'Şifre',
    'auth.submit.login': 'Giriş yap',
    'auth.submit.signup': 'Üye ol',
    'auth.hint.default': 'Neon veritabanına bağlı mobil deneyim.',
    'auth.hint.missing': 'Kullanıcı adı ve şifre gerekli.',
    'auth.hint.success': 'Hoş geldin! Artık görevlerini yönetebilirsin.',
    'perks.title': 'Üyelik avantajları',
    'perks.item1': 'Neon ile kalıcı kayıt ve soft delete geçmişi.',
    'perks.item2':
      'Misafir verileri yerel kalır; giriş yaptığında senkron olur.',
    'perks.item3': 'Paylaşım, kategori ve geri yükleme üyeler için aktif.',
    'hero.kicker': 'todoOverhaul',
    'hero.title': 'Ajans kalitesinde görev akışı',
    'hero.body':
      'Navbar, dropdown ve Neon bağlantısını Expo Router ile yeniden kurguladık. Kategoriler, scroll animasyonları ve reklam alanı hazır.',
    'neon.title': 'Neon bağlantı testi',
    'neon.button': 'Test et',
    'neon.message.idle': 'Neon bağlantısını test etmek için butona dokun.',
    'neon.message.loading': 'Bağlanılıyor...',
    'neon.message.success': 'Bağlantı başarılı! {count} kayıt bulundu.',
    'neon.message.error': 'Bağlantı kurulamadı. URL veya izinleri kontrol et.',
    'todos.heading': 'Görevler',
    'todos.empty': 'Bu kategoride görev yok. Yeni bir tane oluştur.',
    'todos.share': 'Paylaş',
    'todos.delete': 'Sil',
    'todos.restore': 'Geri al',
    'todos.deletedEmpty': 'Silinmiş görev yok.',
    'deleted.description':
      'Soft delete edilmiş görevler kalıcı silmeden önce burada bekliyor. İstediğinde geri yükleyebilirsin.',
    'share.title': 'Paylaşımlar',
    'share.subtitle':
      "Neon'da üretilen paylaşım kodlarını arkadaşlarınla paylaş.",
    'share.empty': 'Henüz paylaşılmış görev yok. Listeden paylaşabilirsin.',
    'ad.label': 'Reklam alanı',
    'ad.title': 'Kampanyanı duyur',
    'ad.copy':
      'İleride sponsorlu içerikler için ayrılmış alan. Hem web hem mobil yerleşimler hazır.',
    'composer.heading': 'Hoş geldin',
    'composer.tagline': 'Yeni görevinizi oluşturun ve planlayın.',
    'composer.titlePlaceholder': 'Görev başlığı',
    'composer.descPlaceholder': 'Detaylar / paylaşılacak notlar',
    'composer.categoryLabel': 'Kategori',
    'composer.submit': 'Görevi kaydet',
    'composer.saving': 'Gönderiliyor...',
    'filter.label': 'Kategori filtrele',
    'filter.all': 'Tümü',
    'filter.short': 'Kısa',
    'filter.medium': 'Orta',
    'filter.long': 'Uzun',
    'filter.urgent': 'Acil',
    'category.short': 'Kısa',
    'category.medium': 'Orta',
    'category.long': 'Uzun',
    'category.urgent': 'Acil',
    'deleted.title': 'Silinen görevler',
    'share.copy': 'Kopyala',
  },
};

type LocaleContextValue = {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
};

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

const format = (
  value: string,
  params: Record<string, string | number> | undefined
) => {
  if (!params) return value;
  return Object.entries(params).reduce(
    (acc, [key, val]) => acc.replace(`{${key}}`, String(val)),
    value
  );
};

/**
 * Minimal locale provider with English/Turkish dictionaries and a simple formatter.
 * Use `t(key, params)` to translate UI strings and `toggleLocale()` to switch.
 */
export const LocaleProvider = ({ children }: PropsWithChildren) => {
  const [locale, setLocale] = useState<Locale>('en');
  const toggleLocale = () => setLocale((prev) => (prev === 'en' ? 'tr' : 'en'));

  const t = (key: string, params?: Record<string, string | number>) => {
    const value = translations[locale][key] ?? translations.en[key] ?? key;
    return format(value, params);
  };

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t,
    }),
    [locale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
};

export const useLocale = () => {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
};
