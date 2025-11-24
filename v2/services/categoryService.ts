import { getSupabaseClient } from '@/template';
import { Category } from '@/types';

export const fetchCategories = async (): Promise<{
  data: Category[] | null;
  error: string | null;
}> => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  } catch (error) {
    return { data: null, error: String(error) };
  }
};

export const fetchUserInterests = async (
  userId: string
): Promise<{ data: string[] | null; error: string | null }> => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('user_interests')
      .select('category_id')
      .eq('user_id', userId);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data.map((item) => item.category_id), error: null };
  } catch (error) {
    return { data: null, error: String(error) };
  }
};

export const toggleUserInterest = async (
  userId: string,
  categoryId: string,
  isSelected: boolean
): Promise<{ error: string | null }> => {
  try {
    const supabase = getSupabaseClient();

    if (isSelected) {
      const { error } = await supabase
        .from('user_interests')
        .delete()
        .eq('user_id', userId)
        .eq('category_id', categoryId);

      if (error) {
        return { error: error.message };
      }
    } else {
      const { error } = await supabase
        .from('user_interests')
        .insert({ user_id: userId, category_id: categoryId });

      if (error) {
        return { error: error.message };
      }
    }

    return { error: null };
  } catch (error) {
    return { error: String(error) };
  }
};
