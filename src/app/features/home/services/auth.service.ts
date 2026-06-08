import { computed, inject, Injectable, signal } from '@angular/core';
import { EMPTY, finalize, Observable, shareReplay, switchMap, tap } from 'rxjs';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { IAuthRequest, IAuthResponse, IResultCreated } from '@app/shared/interfaces';
import { decodeToken } from '@app/shared/helper/jwt.helper';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly ACCESS_KEY = 'access';
  private readonly REFRESH_KEY = 'refresh';
  private readonly USER_ID_KEY = 'userId';

  private readonly _token = signal<string | null>(localStorage.getItem(this.ACCESS_KEY));
  private readonly _userId = signal<number | null>(
    Number(localStorage.getItem(this.USER_ID_KEY)) || null,
  );
  readonly isAuthenticated = computed(() => !!this._token());
  readonly token = this._token.asReadonly();
  readonly userId = this._userId.asReadonly();

  redirectUrl = '/';

  private refreshInProgress$: Observable<IAuthResponse> | null = null;

  signup(data: IAuthRequest): Observable<IAuthResponse> {
    return this.http.post<IResultCreated>('user', data).pipe(
      switchMap(() => this.http.post<IAuthResponse>('login', data)),
      tap((response) => this.handleAuthResponse(response)),
    );
  }

  signin(data: IAuthRequest): Observable<IAuthResponse> {
    return this.http
      .post<IAuthResponse>('login', data)
      .pipe(tap((response) => this.handleAuthResponse(response)));
  }

  refresh(): Observable<IAuthResponse> {
    if (!this.refreshInProgress$) {
      const refreshToken = localStorage.getItem(this.REFRESH_KEY);
      if (!refreshToken) {
        this.logout();
        return EMPTY;
      }
      this.refreshInProgress$ = this.http.post<IAuthResponse>('refresh', { refreshToken }).pipe(
        tap(({ result, token: accessToken, refreshToken: newRefreshToken }) => {
          if (result === 'Authorized') {
            this.saveTokens(accessToken, newRefreshToken, false);
          }
        }),
        shareReplay(1),
        finalize(() => {
          this.refreshInProgress$ = null;
        }),
      );
    }
    return this.refreshInProgress$;
  }

  logout(): void {
    localStorage.removeItem(this.ACCESS_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_ID_KEY);
    this._token.set(null);
    this._userId.set(null);
    void this.router.navigate(['/signin']);
  }

  private saveTokens(accessToken: string, refreshToken: string, isSaveId = true): void {
    localStorage.setItem(this.ACCESS_KEY, accessToken);
    localStorage.setItem(this.REFRESH_KEY, refreshToken);
    this._token.set(accessToken);
    if (isSaveId) {
      const { id } = decodeToken(accessToken);
      if (!id) return;
      localStorage.setItem(this.USER_ID_KEY, String(id));
      this._userId.set(id);
    }
  }

  private handleAuthResponse({ result, token, refreshToken }: IAuthResponse): void {
    if (result === 'Authorized') {
      this.saveTokens(token, refreshToken);
      void this.router.navigateByUrl(this.redirectUrl);
    }
  }
}
