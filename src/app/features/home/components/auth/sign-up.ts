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
import { form, FormField, pattern, required } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/features/home/services/auth.service';
import { EyeIcon } from '@app/shared/components';

type PasswordStrength = 'weak' | 'medium' | 'strong';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const getPasswordStrength = (pwd: string): { level: PasswordStrength; label: string } => {
  if (!pwd) return { level: 'weak', label: '' };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  if (score <= 2) return { level: 'weak', label: 'Слабкий' };
  if (score <= 3) return { level: 'medium', label: 'Середній' };
  return { level: 'strong', label: 'Надійний' };
};

@Component({
  selector: 'tr-sign-up',
  imports: [RouterLink, FormsModule, FormField, EyeIcon],
  templateUrl: './sign-up.html',
  styleUrl: './auth.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignUp {
  private readonly authService = inject(AuthService);
  private readonly toastr = inject(ToastrService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly model = signal({ email: '', password: '', confirm: '' });

  readonly authForm = form(this.model, (s) => {
    required(s.email);
    pattern(s.email, EMAIL_REGEX, { message: 'Невірний формат email' });
    required(s.password);
    required(s.confirm);
  });

  readonly strength = computed(() => getPasswordStrength(this.authForm.password().value()));
  readonly passwordMismatch = computed(() => {
    const password = this.authForm.password().value();
    const confirm = this.authForm.confirm().value();
    return confirm.length > 0 && password !== confirm;
  });
  readonly isInvalidEmail = computed(
    () => this.authForm.email().invalid() && this.authForm.email().dirty(),
  );
  readonly showPassword = signal(false);
  readonly showConfirm = signal(false);
  readonly submitting = signal(false);
  readonly formError = signal<string | null>(null);

  readonly disabled = computed(
    () =>
      this.submitting() ||
      this.authForm.email().invalid() ||
      !this.authForm.password().value() ||
      this.strength().level === 'weak' ||
      !this.authForm.confirm().value() ||
      this.passwordMismatch(),
  );

  handleSubmit(e: Event): void {
    e.preventDefault();
    if (this.disabled()) return;
    this.formError.set(null);
    this.submitting.set(true);
    const { email, password } = this.model();
    this.authService
      .signup({ email, password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (err) => {
          if (err.status === 400 && err.error?.error === 'User already exists') {
            this.formError.set('Користувач з таким email вже існує');
          } else {
            this.toastr.error('Помилка реєстрації');
          }
          this.submitting.set(false);
        },
      });
  }
}
