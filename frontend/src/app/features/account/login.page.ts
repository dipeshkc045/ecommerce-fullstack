import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../core/auth/auth.service';
import { UserApi } from '../../core/api/user.api';

@Component({
  standalone: true,
  selector: 'app-login-page',
  imports: [
    NgIf,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h1 class="mat-headline-small">Login</h1>

    <mat-card>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline" style="width: 100%">
            <mat-label>Email or phone</mat-label>
            <input matInput formControlName="emailOrPhone" autocomplete="username" />
          </mat-form-field>

          <mat-form-field appearance="outline" style="width: 100%">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" />
          </mat-form-field>

          <p *ngIf="error" class="mat-body-medium">{{ error }}</p>

          <div style="display:flex; justify-content:flex-end; gap:12px; align-items:center;">
            <mat-progress-spinner *ngIf="submitting" diameter="20" mode="indeterminate" />
            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || submitting">
              Login
            </button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(UserApi);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  submitting = false;
  error: string | null = null;

  readonly form = this.fb.nonNullable.group({
    emailOrPhone: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    this.error = null;

    this.api.customerLogin(this.form.getRawValue()).subscribe({
      next: (res) => {
        const token = res.data?.accessToken;
        if (!token) {
          this.error = res.message ?? 'Login failed';
          this.submitting = false;
          return;
        }

        this.auth.setAccessToken(token);
        const redirect = this.route.snapshot.queryParamMap.get('redirect') ?? undefined;
        this.router.navigateByUrl(redirect && redirect.startsWith('/') ? redirect : '/');
      },
      error: () => {
        this.error = 'Login failed';
        this.submitting = false;
      }
    });
  }
}
