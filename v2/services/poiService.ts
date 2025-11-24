import { getSupabaseClient } from '@/template';
import { PointOfInterest } from '@/types';

export const fetchPointsOfInterest = async (): Promise<{
  data: PointOfInterest[] | null;
  error: string | null;
}> => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('points_of_interest')
      .select('*, category:categories(*)');

    if (error) {
      return { data: null, error: error.message };
    }

    const normalizedData = data?.map((poi: any) => ({
      ...poi,
      latitude: typeof poi.latitude === 'string' ? parseFloat(poi.latitude) : poi.latitude,
      longitude: typeof poi.longitude === 'string' ? parseFloat(poi.longitude) : poi.longitude,
    })) || null;

    return { data: normalizedData, error: null };
  } catch (error) {
    return { data: null, error: String(error) };
  }
};

export const saveNotification = async (
  userId: string,
  poiId: string,
  distance: number
): Promise<{ error: string | null }> => {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('notifications_history').insert({
      user_id: userId,
      poi_id: poiId,
      distance,
    });

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (error) {
    return { error: String(error) };
  }
};

export const fetchNotificationHistory = async (
  userId: string
): Promise<{ data: any[] | null; error: string | null }> => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('notifications_history')
      .select('*, point_of_interest:points_of_interest(*, category:categories(*))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (error) {
    return { data: null, error: String(error) };
  }
};
