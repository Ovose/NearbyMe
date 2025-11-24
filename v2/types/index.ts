export interface Category {
  id: string;
  parent_id: string | null;
  name: string;
  icon: string;
  color: string;
  created_at?: string;
}

export interface UserInterest {
  id: string;
  user_id: string;
  category_id: string;
  created_at?: string;
  category?: Category;
}

export interface PointOfInterest {
  id: string;
  name: string;
  address: string;
  category_id: string;
  latitude: number;
  longitude: number;
  description?: string;
  phone?: string;
  created_at?: string;
  category?: Category;
}

export interface NotificationHistory {
  id: string;
  user_id: string;
  poi_id: string;
  distance: number;
  created_at: string;
  point_of_interest?: PointOfInterest;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export type UserRole = 'user' | 'admin';

export interface CreatePOIInput {
  name: string;
  address: string;
  category_id: string;
  latitude: number;
  longitude: number;
  description?: string;
  phone?: string;
}
