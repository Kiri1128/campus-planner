import { ApiError } from '../../api/errors';

export function requireToken(accessToken: string | null): string {
  if (!accessToken) {
    throw new ApiError('http', 'Сессия истекла. Войдите снова.', 401);
  }
  return accessToken;
}
