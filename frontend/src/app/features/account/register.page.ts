import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { UserApi } from '../../core/api/user.api';

@Component({
  standalone: true,
  selector: 'app-register-page',
  imports: [
    NgIf,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h1 class="mat-headline-small">Create your account</h1>

    <mat-card class="auth-card">
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <div class="split">
            <mat-form-field appearance="outline">
              <mat-label>First name</mat-label>
              <input matInput formControlName="firstName" autocomplete="given-name" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Last name</mat-label>
              <input matInput formControlName="lastName" autocomplete="family-name" />
            </mat-form-field>
          </div>

          <mat-form-field appearance="outline">
            <mat-label>Email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Phone</mat-label>
            <input matInput type="tel" formControlName="phone" autocomplete="tel" />
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password" />
          </mat-form-field>

          <p *ngIf="error" class="error">{{ error }}</p>

          <div class="actions">
            <mat-progress-spinner *ngIf="submitting" diameter="20" mode="indeterminate" />
            <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || submitting">
              Create account
            </button>
            <a mat-button routerLink="/login">Already have an account?</a>
          </div>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
      :host {
        display: block;
        max-width: 640px;
        margin: 0 auto;
      }

      .auth-card {
        background: rgba(245, 240, 230, 0.9);
        border: 1px solid rgba(87, 66, 46, 0.16);
        box-shadow: 0 14px 38px rgba(87, 66, 46, 0.12);
      }

      .form {
        display: grid;
        gap: 12px;
      }

      .split {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 12px;
      }

      .actions {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }

      .error {
        color: #b3261e;
        margin: 0;
        font-weight: 600;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(UserApi);
  private readonly router = inject(Router);

  submitting = false;
  error: string | null = null;

  readonly form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid || this.submitting) return;
    this.submitting = true;
    this.error = null;

    this.api.customerRegister(this.form.getRawValue()).subscribe({
      next: (res) => {
        if (!res.data?.userId) {
          this.error = res.message ?? 'Registration failed';
          this.submitting = false;
          return;
        }
        this.submitting = false;
        this.router.navigateByUrl('/login');
      },
      error: () => {
        this.error = 'Registration failed';
        this.submitting = false;
      }
    });
  }
}
