import { getSupabaseClient } from '@/template';
import { CreatePOIInput, PointOfInterest } from '@/types';

const supabase = getSupabaseClient();

export async function createPOI(
  input: CreatePOIInput
): Promise<{ data: PointOfInterest | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('points_of_interest')
      .insert({
        name: input.name,
        address: input.address,
        category_id: input.category_id,
        latitude: input.latitude,
        longitude: input.longitude,
        description: input.description,
        phone: input.phone,
      })
      .select('*, category:categories(*)')
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error: any) {
    console.error('Create POI error:', error);
    return { data: null, error: error.message || 'Ошибка создания точки' };
  }
}

export async function updatePOI(
  id: string,
  input: Partial<CreatePOIInput>
): Promise<{ data: PointOfInterest | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('points_of_interest')
      .update(input)
      .eq('id', id)
      .select('*, category:categories(*)')
      .single();

    if (error) throw error;

    return { data, error: null };
  } catch (error: any) {
    console.error('Update POI error:', error);
    return { data: null, error: error.message || 'Ошибка обновления точки' };
  }
}

export async function deletePOI(
  id: string
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('points_of_interest')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return { error: null };
  } catch (error: any) {
    console.error('Delete POI error:', error);
    return { error: error.message || 'Ошибка удаления точки' };
  }
}

export async function checkIsAdmin(): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (error || !data) return false;

    return data.role === 'admin';
  } catch (error) {
    console.error('Check admin error:', error);
    return false;
  }
}
