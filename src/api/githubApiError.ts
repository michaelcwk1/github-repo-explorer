 export class GithubApiError extends Error {
  readonly kind: 'rate-limited' | 'not-found' | 'network' | 'unknown';

  constructor(kind: GithubApiError['kind'], message: string) {
    super(message);
    this.name = 'GithubApiError';
    this.kind = kind;
  }
}
