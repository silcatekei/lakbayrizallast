
export enum LocationCategory {
  ATTRACTION = 'Attraction',
  CAFE = 'Café',
  LANDMARK = 'Landmark',
  RESTAURANT = 'Restaurant'
}

export interface Location {
  id: string;
  name: string;
  category: LocationCategory;
  description: string;
  lat: number;
  lng: number;
  rating: number;
  imageUrls: string[];
  city: 'Antipolo' | 'Angono';
}

export interface RouteStep {
  instruction: string;
  distance: string;
  mode: 'WALK' | 'JEEP' | 'TRICYCLE' | 'BUS';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum UserRole {
  GUEST = 'guest',
  USER = 'user',
  ADMIN = 'admin'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export enum AppView {
  LANDING = 'landing',
  EXPLORE = 'explore',
  MAP = 'map',
  DETAILS = 'details',
  ADMIN = 'admin',
  PROFILE = 'profile'
}
