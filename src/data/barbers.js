export const barbers = [
  {
    id: 1,
    name: 'Amir Khan',
    specialty: 'Classic Cut & Beard Styling',
    rating: 4.9,
    experience: '8 years',
    location: 'Downtown Studio',
    description:
      'Known for sharp fades, clean beard lines, and laid-back consultations.',
    initials: 'AK',
    services: [
      { name: 'Classic Haircut', price: 20, duration: '30 min', tag: 'Best seller' },
      { name: 'Beard Trim', price: 15, duration: '20 min', tag: 'Quick fix' },
      { name: 'Facial Grooming', price: 25, duration: '35 min', tag: 'Premium' },
    ],
    availableSlots: ['09:00', '10:30', '13:00', '16:30'],
  },
  {
    id: 2,
    name: 'Liam Carter',
    specialty: 'Modern Styling & Precision',
    rating: 4.8,
    experience: '6 years',
    location: 'West End Barbers',
    description:
      'Perfect for clients who want a fresh cut with a modern edge and texture.',
    initials: 'LC',
    services: [
      { name: 'Skin Fade', price: 24, duration: '35 min', tag: 'Popular' },
      { name: 'Scissor Cut', price: 22, duration: '30 min', tag: 'Classic' },
      { name: 'Hot Towel Shave', price: 28, duration: '40 min', tag: 'Luxury' },
    ],
    availableSlots: ['08:30', '11:00', '14:30', '17:00'],
  },
  {
    id: 3,
    name: 'Noah Brooks',
    specialty: 'Gentlemen’s Grooming',
    rating: 5.0,
    experience: '10 years',
    location: 'Old Town Lounge',
    description:
      'A calm, polished experience for clients who want detail and comfort.',
    initials: 'NB',
    services: [
      { name: 'Executive Cut', price: 30, duration: '45 min', tag: 'Signature' },
      { name: 'Beard Sculpt', price: 18, duration: '25 min', tag: 'Popular' },
      { name: 'Luxury Facial', price: 35, duration: '45 min', tag: 'Relaxing' },
    ],
    availableSlots: ['09:30', '12:00', '15:00', '18:00'],
  },
]
