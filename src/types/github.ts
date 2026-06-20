/**
 * Minimal shapes of the GitHub REST API v3 responses this app relies on.
 * Only the fields we actually use are declared, so the rest of the app
 * stays decoupled from GitHub's full schema.
 * Docs: https://developer.github.com/v3/
 */

export interface GithubUserSummary {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
}

export interface GithubUserSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GithubUserSummary[];
}

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
  updated_at: string;
}

export interface UserListItem extends GithubUserSummary {
  status: 'idle' | 'loading' | 'success' | 'error';
  repos: GithubRepo[];
  errorMessage?: string;
}
