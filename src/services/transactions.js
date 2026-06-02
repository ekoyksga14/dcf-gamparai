import { supabase } from '../supabase.js';

export async function fetchTransactions() {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('id, date, type, category, amount, note, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return data ?? [];
  } catch (error) {
    console.error('fetchTransactions error:', error);
    throw error;
  }
}

export async function createTransaction(payload) {
  try {
    const { data, error } = await supabase.from('transactions').insert([payload]);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('createTransaction error:', error);
    throw error;
  }
}

export async function updateTransaction(id, payload) {
  try {
    const { data, error } = await supabase.from('transactions').update(payload).eq('id', id);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('updateTransaction error:', error);
    throw error;
  }
}

export async function deleteTransaction(id) {
  try {
    const { data, error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('deleteTransaction error:', error);
    throw error;
  }
}
