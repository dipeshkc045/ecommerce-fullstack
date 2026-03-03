import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, map, of, switchMap } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

import { CartService } from '../../core/cart/cart.service';
import { ProductApi, type ProductResponse } from '../../core/api/product.api';

@Component({
  standalone: true,
  selector: 'app-cart-page',
  imports: [
    NgIf,
    NgFor,
    RouterLink,
    MatCardModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule
  ],
  template: `
    <h1 class="mat-headline-small">Cart</h1>

    <mat-card *ngIf="lines().length === 0">
      <mat-card-content>Cart is empty.</mat-card-content>
      <mat-card-actions>
        <a mat-flat-button color="primary" routerLink="/products">Shop products</a>
      </mat-card-actions>
    </mat-card>

    <mat-card *ngIf="lines().length > 0">
      <mat-card-content>
        <mat-list>
          <mat-list-item *ngFor="let line of lines()">
            <div matListItemTitle>
              {{ line.product?.name ?? ('Product #' + line.productId) }}
            </div>
            <div matListItemLine>
              Qty: {{ line.quantity }}
              <span *ngIf="line.product"> · Price: {{ line.product.price }}</span>
            </div>
            <button mat-icon-button type="button" (click)="cart.remove(line.productId)" aria-label="Remove">
              <mat-icon>delete</mat-icon>
            </button>
          </mat-list-item>
        </mat-list>

        <mat-divider />

        <div class="totals">
          <div>Total items: {{ cart.totalItems() }}</div>
          <div *ngIf="totalAmount() !== null">Total: {{ totalAmount() }}</div>
        </div>
      </mat-card-content>

      <mat-card-actions align="end">
        <button mat-button type="button" (click)="cart.clear()">Clear</button>
        <a mat-flat-button color="primary" routerLink="/checkout">Checkout</a>
      </mat-card-actions>
    </mat-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartPage {
  protected readonly cart = inject(CartService);
  private readonly products = inject(ProductApi);

  private readonly cartItems$ = toObservable(this.cart.items);

  readonly lines = toSignal(
    this.cartItems$.pipe(
      switchMap((items) => {
        if (items.length === 0) return of([] as CartLine[]);

        const lines$ = items.map((item) =>
          this.products.getByIdCached(Number(item.productId)).pipe(
            map((product) => ({ productId: item.productId, quantity: item.quantity, product })),
            catchError(() => of({ productId: item.productId, quantity: item.quantity, product: null }))
          )
        );

        return combineLatest(lines$);
      })
    ),
    { initialValue: [] as CartLine[] }
  );

  readonly totalAmount = computed(() => {
    const lines = this.lines();
    if (lines.length === 0) return null;

    const sum = lines.reduce((acc, line) => {
      const price = line.product ? Number(line.product.price) : 0;
      return acc + price * line.quantity;
    }, 0);

    return Number.isFinite(sum) ? sum.toFixed(2) : null;
  });
}

type CartLine = {
  productId: string;
  quantity: number;
  product: ProductResponse | null;
};
