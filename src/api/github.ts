import type { GithubRepo, GithubUserSearchResponse, GithubUserSummary } from '../types/github';
import { GithubApiError } from './githubApiError';

const BASE_URL = 'https://api.github.com';

const MAX_USERS = 5;

const REPOS_PER_PAGE = 100;

async function githubFetch(url: string, signal?: AbortSignal): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err; // let callers / consumers ignore aborted requests
    }
    throw new GithubApiError('network', 'Tidak dapat terhubung ke GitHub. Periksa koneksi internet Anda.');
  }

  if (response.status === 403) {
    const remaining = response.headers.get('x-ratelimit-remaining');
    if (remaining === '0') {
      const resetHeader = response.headers.get('x-ratelimit-reset');
      const resetDate = resetHeader ? new Date(Number(resetHeader) * 1000) : null;
      const resetText = resetDate
        ? ` Coba lagi setelah ${resetDate.toLocaleTimeString()}.`
        : ' Coba lagi dalam beberapa menit.';
      throw new GithubApiError('rate-limited', `Batas permintaan GitHub API tercapai.${resetText}`);
    }
  }

  if (response.status === 404) {
    throw new GithubApiError('not-found', 'Pengguna GitHub tidak ditemukan.');
  }

  if (!response.ok) {
    throw new GithubApiError('unknown', `GitHub API mengembalikan kesalahan (status ${response.status}).`);
  }

  return response;
}
 
export async function searchUsers(query: string, signal?: AbortSignal): Promise<GithubUserSummary[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = `${BASE_URL}/search/users?q=${encodeURIComponent(trimmed)}&per_page=${MAX_USERS}`;
  const response = await githubFetch(url, signal);
  const data = (await response.json()) as GithubUserSearchResponse;
  return data.items.slice(0, MAX_USERS);
}

 
export async function getAllUserRepos(username: string, signal?: AbortSignal): Promise<GithubRepo[]> {
  const repos: GithubRepo[] = [];
  let page = 1;

  while (true) {
    const url = `${BASE_URL}/users/${encodeURIComponent(username)}/repos?per_page=${REPOS_PER_PAGE}&page=${page}&sort=updated`;
    const response = await githubFetch(url, signal);
    const batch = (await response.json()) as GithubRepo[];
    repos.push(...batch);

    if (batch.length < REPOS_PER_PAGE) break;
    page += 1;
  }

  return repos;
}
