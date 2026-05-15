import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, EMPTY, switchMap } from 'rxjs';
import { AuthService } from '@app/features/home/services/auth.service';
import { isTokenExpired } from '@app/shared/helper/jwt.helper';

const PUBLIC_URLS = ['user', 'login', 'refresh'];

const withToken = <T>(req: HttpRequest<T>, token: string): HttpRequest<T> =>
  req.clone({ headers: req.headers.set('Authorization', `Bearer ${token}`) });

const isPublicRequest = (req: HttpRequest<unknown>): boolean =>
  PUBLIC_URLS.some((url) => req.url.endsWith(url));

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  if (isPublicRequest(req)) return next(req);

  const token = authService.token();
  if (!token) {
    authService.logout();
    return EMPTY;
  }

  if (!isTokenExpired(token)) {
    return next(withToken(req, token));
  }

  return authService.refresh().pipe(
    switchMap(() => {
      const newToken = authService.token();
      return newToken ? next(withToken(req, newToken)) : EMPTY;
    }),
    catchError(() => {
      authService.logout();
      return EMPTY;
    }),
  );
};
