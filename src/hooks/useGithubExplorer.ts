import { useCallback, useRef, useState } from 'react';
import { getAllUserRepos, searchUsers } from '../api/github';
import { GithubApiError } from '../api/githubApiError';
import type { UserListItem } from '../types/github';

type SearchStatus = 'idle' | 'loading' | 'success' | 'error';

interface SearchState {
  query: string;
  submittedQuery: string | null;
  status: SearchStatus;
  errorMessage: string | null;
  users: UserListItem[];
  expandedIds: Record<number, boolean>;
}

const initialState: SearchState = {
  query: '',
  submittedQuery: null,
  status: 'idle',
  errorMessage: null,
  users: [],
  expandedIds: {},
};

function describeError(err: unknown): string {
  if (err instanceof GithubApiError) return err.message;
  return 'Terjadi kesalahan yang tidak terduga. Silakan coba lagi.';
}

export function useGithubExplorer() {
  const [state, setState] = useState<SearchState>(initialState);

  const searchAbortRef = useRef<AbortController | null>(null);
  const repoRequestTokens = useRef<Map<number, number>>(new Map());

  const setQuery = useCallback((query: string) => {
    setState((prev) => ({ ...prev, query }));
  }, []);

  const runSearch = useCallback(async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: 'Masukkan nama pengguna terlebih dahulu.',
        users: [],
        submittedQuery: null,
      }));
      return;
    }

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    setState((prev) => ({ ...prev, status: 'loading', errorMessage: null }));

    try {
      const results = await searchUsers(trimmed, controller.signal);
      setState((prev) => ({
        ...prev,
        status: 'success',
        submittedQuery: trimmed,
        users: results.map((u) => ({ ...u, status: 'idle', repos: [] })),
        expandedIds: {},
      }));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage: describeError(err),
        users: [],
        submittedQuery: trimmed,
      }));
    }
  }, []);

  const submitSearch = useCallback(() => {
    runSearch(state.query);
  }, [runSearch, state.query]);

  const fetchReposFor = useCallback((userId: number, login: string) => {
    const token = (repoRequestTokens.current.get(userId) ?? 0) + 1;
    repoRequestTokens.current.set(userId, token);

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, status: 'loading' } : u)),
    }));

    getAllUserRepos(login)
      .then((repos) => {
        if (repoRequestTokens.current.get(userId) !== token) return;  
        setState((latest) => ({
          ...latest,
          users: latest.users.map((u) => (u.id === userId ? { ...u, status: 'success', repos } : u)),
        }));
      })
      .catch((err) => {
        if (repoRequestTokens.current.get(userId) !== token) return;  
        setState((latest) => ({
          ...latest,
          users: latest.users.map((u) =>
            u.id === userId ? { ...u, status: 'error', errorMessage: describeError(err) } : u,
          ),
        }));
      });
  }, []);

  const toggleUser = useCallback(
    (userId: number) => {
      setState((prev) => ({
        ...prev,
        expandedIds: { ...prev.expandedIds, [userId]: !prev.expandedIds[userId] },
      }));

      const user = state.users.find((u) => u.id === userId);
      const isCurrentlyExpanded = state.expandedIds[userId];
      const aboutToExpand = !isCurrentlyExpanded;

      if (user && aboutToExpand && user.status === 'idle') {
        fetchReposFor(userId, user.login);
      }
    },
    [state.users, state.expandedIds, fetchReposFor],
  );

  const retryUserRepos = useCallback(
    (userId: number) => {
      const user = state.users.find((u) => u.id === userId);
      if (user) fetchReposFor(userId, user.login);
    },
    [state.users, fetchReposFor],
  );

  return {
    query: state.query,
    submittedQuery: state.submittedQuery,
    status: state.status,
    errorMessage: state.errorMessage,
    users: state.users,
    expandedIds: state.expandedIds,
    setQuery,
    submitSearch,
    toggleUser,
    retryUserRepos,
  };
}
