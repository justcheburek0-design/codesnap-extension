/**
 * CodeSnap — React Hooks
 * 
 * Custom hooks for managing snippets, search, and settings state.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Snippet, SnippetInput, SnippetFilter, SortOptions, PaginatedSnippets,
  AppSettings, StorageStats
} from '../types';
import { StorageManager } from '../utils/storage';

/** Hook for managing search query and filters */
export function useSnippetFilter() {
  const [query, setQuery] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortField, setSortField] = useState<'createdAt' | 'updatedAt' | 'title' | 'language'>('updatedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const filter: SnippetFilter = useMemo(() => ({
    query: query || undefined,
    languages: selectedLanguages.length > 0 ? selectedLanguages as any : undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
    favoritesOnly: favoritesOnly || undefined,
  }), [query, selectedLanguages, selectedTags, favoritesOnly]);

  const sort: SortOptions = useMemo(() => ({
    field: sortField,
    direction: sortDirection,
  }), [sortField, sortDirection]);

  const resetFilters = useCallback(() => {
    setQuery('');
    setSelectedLanguages([]);
    setSelectedTags([]);
    setFavoritesOnly(false);
    setSortField('updatedAt');
    setSortDirection('desc');
  }, []);

  return {
    query, setQuery,
    selectedLanguages, setSelectedLanguages,
    selectedTags, setSelectedTags,
    favoritesOnly, setFavoritesOnly,
    sortField, setSortField,
    sortDirection, setSortDirection,
    filter, sort, resetFilters,
  };
}

/** Hook for paginated snippet list */
export function useSnippetList(filter: SnippetFilter, sort: SortOptions, page = 1, pageSize = 20) {
  const [result, setResult] = useState<PaginatedSnippets>({
    snippets: [], total: 0, page: 1, pageSize, totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSnippets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await StorageManager.searchSnippets(filter, sort, page, pageSize);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }, [filter.query, filter.languages?.join(','), filter.tags?.join(','), filter.favoritesOnly,
      sort.field, sort.direction, page, pageSize]);

  useEffect(() => {
    fetchSnippets();
  }, [fetchSnippets]);

  return { ...result, loading, error, refetch: fetchSnippets };
}

/** Hook for managing a single snippet (create/update/delete) */
export function useSnippetActions() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSnippet = useCallback(async (input: SnippetInput): Promise<Snippet | null> => {
    setSaving(true);
    setError(null);
    try {
      const result = await StorageManager.createSnippet(input);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка создания');
      return null;
    } finally {
      setSaving(false);
    }
  }, []);

  const updateSnippet = useCallback(async (id: string, updates: Partial<SnippetInput>): Promise<Snippet | null> => {
    setSaving(true);
    setError(null);
    try {
      const result = await StorageManager.updateSnippet(id, updates);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка обновления');
      return null;
    } finally {
      setSaving(false);
    }
  }, []);

  const deleteSnippet = useCallback(async (id: string): Promise<boolean> => {
    try {
      return await StorageManager.deleteSnippet(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления');
      return false;
    }
  }, []);

  const deleteMultiple = useCallback(async (ids: string[]): Promise<number> => {
    return StorageManager.deleteMultiple(ids);
  }, []);

  const toggleFavorite = useCallback(async (id: string): Promise<Snippet | null> => {
    try {
      return await StorageManager.toggleFavorite(id);
    } catch {
      return null;
    }
  }, []);

  const duplicateSnippet = useCallback(async (id: string): Promise<Snippet | null> => {
    try {
      return await StorageManager.duplicateSnippet(id);
    } catch {
      return null;
    }
  }, []);

  return {
    createSnippet, updateSnippet, deleteSnippet, deleteMultiple,
    toggleFavorite, duplicateSnippet,
    saving, error, clearError: () => setError(null),
  };
}

/** Hook for app settings */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    StorageManager.getSettings().then(s => {
      setSettings(s);
      setLoading(false);
    });
  }, []);

  const updateSettings = useCallback(async (updates: Partial<AppSettings>) => {
    const updated = await StorageManager.saveSettings(updates);
    setSettings(updated);
    return updated;
  }, []);

  return { settings, loading, updateSettings };
}

/** Hook for storage statistics */
export function useStats() {
  const [stats, setStats] = useState<StorageStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await StorageManager.getStats();
      setStats(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, refetch: fetchStats };
}

/** Hook for available tags */
export function useTags() {
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTags = useCallback(async () => {
    setLoading(true);
    try {
      const data = await StorageManager.getAllTags();
      setTags(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  return { tags, loading, refetch: fetchTags };
}

