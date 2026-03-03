import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from '../../core/auth/auth.service';
import { OrderApi } from '../../core/api/order.api';

@Component({
  standalone: true,
  selector: 'app-orders-page',
  imports: [NgIf, NgFor, DatePipe, MatCardModule, MatListModule, MatProgressSpinnerModule],
  template: `
    <h1 class="mat-headline-small">Orders</h1>

    <mat-card *ngIf="!auth.isLoggedIn()">
      <mat-card-content>Please login to view orders.</mat-card-content>
    </mat-card>

    <div class="center" *ngIf="auth.isLoggedIn() && orders() === undefined">
      <mat-progress-spinner diameter="32" mode="indeterminate" />
    </div>

    <mat-card *ngIf="auth.isLoggedIn() && orders() && orders()!.length === 0">
      <mat-card-content>No orders found.</mat-card-content>
    </mat-card>

    <mat-card *ngIf="auth.isLoggedIn() && orders() && orders()!.length > 0" class="orders-card">
      <mat-card-content>
        <mat-list>
          <mat-list-item *ngFor="let o of orders()!">
            <div matListItemTitle>{{ o.orderNumber }}</div>
            <div matListItemLine>
              <span class="status" [class.success]="o.status?.toLowerCase() === 'completed'">{{ o.status }}</span>
              · {{ o.totalAmount }} {{ o.currency }} · {{ o.createdAt | date:'medium' }}
            </div>
          </mat-list-item>
        </mat-list>
      </mat-card-content>
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .orders-card {
        background: rgba(245, 240, 230, 0.9);
        border: 1px solid rgba(87, 66, 46, 0.12);
        box-shadow: 0 10px 26px rgba(87, 66, 46, 0.08);
      }

      .status {
        display: inline-flex;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(87, 66, 46, 0.08);
        border: 1px solid rgba(87, 66, 46, 0.14);
        font-weight: 600;
      }

      .status.success {
        background: rgba(16, 185, 129, 0.14);
        border-color: rgba(16, 185, 129, 0.4);
      }
    `
  ]
})
export class OrdersPage {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(OrderApi);

  private readonly userId$ = toObservable(this.auth.userId);

  readonly orders = toSignal(
    this.userId$.pipe(
      switchMap((userId) => (userId ? this.api.getByUserId(userId) : of(undefined)))
    )
  );
}
