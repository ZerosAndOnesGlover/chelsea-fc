import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UseFieldSuggestionsProps {
  tableName: 'contacts';
  fieldName: string;
  enabled?: boolean;
}

interface Suggestion {
  value: string;
  count: number;
}

export const useFieldSuggestions = ({ tableName, fieldName, enabled = true }: UseFieldSuggestionsProps) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSuggestions = async () => {
    if (!enabled) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select(fieldName);

      if (error) throw error;

      // Count occurrences and filter out null/empty values
      const valueCounts = data.reduce((acc, row) => {
        const value = row[fieldName];
        if (value && typeof value === 'string' && value.trim()) {
          const trimmedValue = value.trim().replace(/\s+/g, ' ');
          acc[trimmedValue] = (acc[trimmedValue] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      // Convert to array and sort by count
      const suggestionList = Object.entries(valueCounts)
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count);

      setSuggestions(suggestionList);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuggestions();
  }, [tableName, fieldName, enabled]);

  return { suggestions, loading, refresh: fetchSuggestions };
};
