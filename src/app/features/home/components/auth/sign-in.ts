import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '@app/features/home/services/auth.service';
import { EyeIcon } from '@app/shared/components';

@Component({
  selector: 'tr-sign-in',
  imports: [RouterLink, FormsModule, FormField, EyeIcon],
  templateUrl: './sign-in.html',
  styleUrl: './auth.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignIn {
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly model = signal({ email: '', password: '' });

  readonly authForm = form(this.model, (s) => {
    required(s.email);
    required(s.password);
  });

  readonly showPassword = signal(false);
  readonly submitting = signal(false);
  readonly authError = signal('');

  readonly disabled = computed(
    () => this.submitting() || !this.authForm.email().value() || !this.authForm.password().value(),
  );

  clearAuthError(): void {
    if (this.authError()) this.authError.set('');
  }

  handleSubmit(e: Event): void {
    e.preventDefault();
    if (this.disabled()) return;
    this.submitting.set(true);
    const { email, password } = this.model();
    this.authService
      .signin({ email, password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => {
          this.authError.set('Невірний email або пароль');
          this.submitting.set(false);
        },
      });
  }
}
