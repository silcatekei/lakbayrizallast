
import { Location, LocationCategory } from '../types';

export const LOCATIONS: Location[] = [
  {
    id: '1',
    name: 'Pinto Art Museum',
    category: LocationCategory.ATTRACTION,
    description: 'A contemporary art museum and gallery in Antipolo, Rizal. It is known for its Mediterranean-inspired architecture and vast collection of Philippine contemporary art.',
    lat: 14.5828,
    lng: 121.1645,
    rating: 4.8,
    imageUrls: [
      'https://picsum.photos/seed/pinto1/800/600',
      'https://picsum.photos/seed/pinto2/800/600',
      'https://picsum.photos/seed/pinto3/800/600'
    ],
    city: 'Antipolo'
  },
  {
    id: '2',
    name: 'Antipolo Cathedral',
    category: LocationCategory.LANDMARK,
    description: 'The National Shrine of Our Lady of Peace and Good Voyage. A major pilgrimage site especially during the month of May.',
    lat: 14.5891,
    lng: 121.1764,
    rating: 4.9,
    imageUrls: [
      'https://picsum.photos/seed/cathedral1/800/600',
      'https://picsum.photos/seed/cathedral2/800/600'
    ],
    city: 'Antipolo'
  },
  {
    id: '3',
    name: 'Hinulugang Taktak',
    category: LocationCategory.ATTRACTION,
    description: 'A legendary waterfall and protected area in Antipolo. It has been recently renovated with new facilities for picnics and recreation.',
    lat: 14.5954,
    lng: 121.1678,
    rating: 4.5,
    imageUrls: [
      'https://picsum.photos/seed/falls1/800/600',
      'https://picsum.photos/seed/falls2/800/600',
      'https://picsum.photos/seed/falls3/800/600'
    ],
    city: 'Antipolo'
  },
  {
    id: '4',
    name: 'Angono Petroglyphs',
    category: LocationCategory.LANDMARK,
    description: 'The oldest known work of art in the Philippines, dating back to the late Neolithic period. It features 127 human and animal figures engraved on the rock wall.',
    lat: 14.5218,
    lng: 121.1442,
    rating: 4.7,
    imageUrls: [
      'https://picsum.photos/seed/petro1/800/600',
      'https://picsum.photos/seed/petro2/800/600'
    ],
    city: 'Angono'
  },
  {
    id: '5',
    name: 'Balaw Balaw Restaurant',
    category: LocationCategory.RESTAURANT,
    description: 'A famous exotic restaurant and art gallery in Angono. Known for serving "Minaluto" and other traditional Filipino dishes with a twist.',
    lat: 14.5275,
    lng: 121.1556,
    rating: 4.6,
    imageUrls: [
      'https://picsum.photos/seed/balaw1/800/600',
      'https://picsum.photos/seed/balaw2/800/600'
    ],
    city: 'Angono'
  },
  {
    id: '6',
    name: 'Cloud 9 360 View',
    category: LocationCategory.ATTRACTION,
    description: 'Offers a 360-degree view of Metro Manila and the Sierra Madre mountains. Features a hanging bridge that leads to the viewing deck.',
    lat: 14.6141,
    lng: 121.1655,
    rating: 4.4,
    imageUrls: [
      'https://picsum.photos/seed/cloud1/800/600',
      'https://picsum.photos/seed/cloud2/800/600',
      'https://picsum.photos/seed/cloud3/800/600'
    ],
    city: 'Antipolo'
  }
];
