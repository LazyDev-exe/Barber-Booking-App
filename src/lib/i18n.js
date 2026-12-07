// i18n-ready dictionary (English default; Urdu-ready keys)
export const messages = {
  en: {
    brand: 'BarberHub',
    tagline: 'Reserve your perfect cut',
    exploreShops: 'Explore Shops',
    myBookings: 'My Bookings',
    barberStudio: 'Barber Studio',
    signIn: 'Sign in',
    signOut: 'Sign out',
  },
  ur: {
    brand: 'باربر ہب',
    tagline: 'اپنا بہترین کٹ بک کریں',
    exploreShops: 'دکانیں دیکھیں',
    myBookings: 'میری بکنگز',
    barberStudio: 'باربر اسٹوڈیو',
    signIn: 'لاگ ان',
    signOut: 'لاگ آؤٹ',
  },
}

export function t(key, locale = 'en') {
  return messages[locale]?.[key] ?? messages.en[key] ?? key
}
