import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';

import { ProductApi, type ProductResponse } from '../../core/api/product.api';
import { CartService } from '../../core/cart/cart.service';
import { InventoryApi, type InventoryResponse } from '../../core/api/inventory.api';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  standalone: true,
  selector: 'app-products-page',
  imports: [
    NgIf,
    NgFor,
    RouterLink,
    FormsModule,
    CurrencyPipe,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="shop-layout">
      <!-- SIDEBAR -->
      <aside class="sidebar">
        <div class="filter-section">
          <h3>Category</h3>
          <label class="filter-option" *ngFor="let cat of categories">
            <input type="checkbox" 
                   [checked]="selectedCategories().includes(cat)"
                   (change)="toggleCategory(cat)" />
            <span>{{ cat }}</span>
          </label>
        </div>

        <div class="filter-section">
          <h3>Price Range</h3>
          <label class="filter-option" *ngFor="let range of priceRanges">
            <input type="radio" 
                   name="priceRange"
                   [checked]="selectedPriceRange() === range.id"
                   (change)="selectPriceRange(range.id)" />
            <span>{{ range.label }}</span>
          </label>
          <button class="clear-btn" *ngIf="selectedPriceRange()" (click)="selectPriceRange(null)">
            Clear
          </button>
        </div>

        <button class="reset-filters" (click)="resetFilters()">
          <mat-icon>refresh</mat-icon>
          Reset All Filters
        </button>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="main-content">
        <div class="header-row">
          <div class="breadcrumb">
            <a routerLink="/">Home</a> / <span>Products</span>
          </div>
          <div class="results-info">
            Showing {{ filteredProducts().length }} of {{ allProducts()?.length || 0 }} products
          </div>
        </div>

        <h1>All Products</h1>

        <div class="center" *ngIf="allProducts() === undefined">
          <mat-progress-spinner diameter="40" mode="indeterminate" />
        </div>

        <p class="no-products" *ngIf="allProducts() && filteredProducts().length === 0">
          No products match your filters.
        </p>

        <div class="product-grid" *ngIf="allProducts() && filteredProducts().length > 0">
          <article class="product-card" *ngFor="let p of filteredProducts(); let i = index">
            <a [routerLink]="['/products', p.id]" class="product-image">
              <img [src]="p.imageUrl || fallbackImage" [alt]="p.name" />
              <span class="product-badge" [class]="badgeClass(i)">{{ badgeText(i) }}</span>
            </a>
            <div class="product-info">
              <div class="rating">
                <span class="stars">★★★★★</span>
                <span class="rating-value">4.{{ 5 + i % 5 }}</span>
              </div>
              <h3><a [routerLink]="['/products', p.id]">{{ p.name }}</a></h3>
              <p class="sku">SKU: {{ p.sku }}</p>
              <div class="price-row">
                <span class="price">{{ p.price | currency:'USD':'symbol' }}</span>
                <button class="cart-btn" (click)="addToCart(p.id); $event.preventDefault()">
                  <mat-icon>shopping_bag</mat-icon>
                </button>
              </div>
            </div>
          </article>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      background: #fafafa;
      min-height: 100vh;
    }

    .shop-layout {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 32px;
      max-width: 1400px;
      margin: 0 auto;
      padding: 40px;
    }

    /* SIDEBAR */
    .sidebar {
      background: #fff;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
      height: fit-content;
      position: sticky;
      top: 100px;
    }

    .filter-section {
      margin-bottom: 28px;
    }

    .filter-section h3 {
      font-size: 14px;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 16px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .filter-option {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
      cursor: pointer;
      font-size: 14px;
      color: #475569;
    }

    .filter-option input {
      accent-color: #ff6f61;
      width: 16px;
      height: 16px;
    }

    .clear-btn {
      background: none;
      border: none;
      color: #ff6f61;
      font-size: 13px;
      cursor: pointer;
      padding: 0;
      margin-top: 4px;
    }

    .reset-filters {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 12px;
      background: #f1f5f9;
      border: none;
      border-radius: 8px;
      color: #64748b;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .reset-filters:hover {
      background: #e2e8f0;
      color: #1a1a2e;
    }

    .reset-filters mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* MAIN CONTENT */
    .main-content {
      min-width: 0;
    }

    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .breadcrumb {
      font-size: 13px;
      color: #64748b;
    }

    .breadcrumb a {
      color: #64748b;
      text-decoration: none;
    }

    .breadcrumb a:hover {
      color: #ff6f61;
    }

    .results-info {
      font-size: 13px;
      color: #64748b;
    }

    h1 {
      font-size: 32px;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 28px;
    }

    .center {
      display: flex;
      justify-content: center;
      padding: 60px;
    }

    .no-products {
      text-align: center;
      color: #64748b;
      padding: 60px;
      background: #fff;
      border-radius: 12px;
    }

    /* PRODUCT GRID */
    .product-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }

    .product-card {
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 40px rgba(0,0,0,0.12);
    }

    .product-image {
      display: block;
      position: relative;
      height: 240px;
      background: #f5f5f5;
    }

    .product-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .product-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .product-badge.bestseller { background: #ef4444; color: #fff; }
    .product-badge.new { background: #f59e0b; color: #fff; }
    .product-badge.sale { background: #10b981; color: #fff; }
    .product-badge.hot { background: #ec4899; color: #fff; }

    .product-info {
      padding: 16px;
    }

    .rating {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 8px;
    }

    .stars { color: #f59e0b; font-size: 12px; }
    .rating-value { color: #64748b; font-size: 13px; }

    .product-info h3 {
      font-size: 15px;
      font-weight: 600;
      margin: 0 0 4px;
    }

    .product-info h3 a {
      color: #1a1a2e;
      text-decoration: none;
    }

    .product-info h3 a:hover {
      color: #ff6f61;
    }

    .sku {
      font-size: 12px;
      color: #94a3b8;
      margin: 0 0 12px;
    }

    .price-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .price {
      font-size: 18px;
      font-weight: 700;
      color: #1a1a2e;
    }

    .cart-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #1a1a2e;
      color: #fff;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }

    .cart-btn:hover {
      background: #ff6f61;
    }

    .cart-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* RESPONSIVE */
    @media (max-width: 1024px) {
      .shop-layout {
        grid-template-columns: 1fr;
        padding: 24px;
      }
      .sidebar {
        position: static;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
      }
      .filter-section { margin-bottom: 0; }
      .reset-filters { grid-column: 1 / -1; }
    }

    @media (max-width: 768px) {
      .sidebar {
        grid-template-columns: 1fr;
      }
      .product-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 480px) {
      .product-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductsPage {
  private readonly api = inject(ProductApi);
  private readonly cart = inject(CartService);
  private readonly inventoryApi = inject(InventoryApi);

  readonly allProducts = toSignal(this.api.getAll());
  readonly fallbackImage = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80';

  readonly categories = ['Women', 'Men', 'Accessories', 'Footwear', 'Electronics', 'Home'];
  readonly priceRanges = [
    { id: '0-50', label: 'Under $50', min: 0, max: 50 },
    { id: '50-100', label: '$50 - $100', min: 50, max: 100 },
    { id: '100-200', label: '$100 - $200', min: 100, max: 200 },
    { id: '200+', label: 'Over $200', min: 200, max: Infinity }
  ];

  readonly selectedCategories = signal<string[]>([]);
  readonly selectedPriceRange = signal<string | null>(null);

  readonly filteredProducts = computed(() => {
    let products = this.allProducts() ?? [];
    
    const cats = this.selectedCategories();
    if (cats.length > 0) {
      products = products.filter(p => p.categoryName && cats.includes(p.categoryName));
    }

    const rangeId = this.selectedPriceRange();
    if (rangeId) {
      const range = this.priceRanges.find(r => r.id === rangeId);
      if (range) {
        products = products.filter(p => +p.price >= range.min && +p.price < range.max);
      }
    }

    return products;
  });

  private readonly inventoryMap = signal<
    Record<number, InventoryResponse | 'loading' | 'error' | undefined>
  >({});

  toggleCategory(cat: string): void {
    this.selectedCategories.update(cats => 
      cats.includes(cat) ? cats.filter(c => c !== cat) : [...cats, cat]
    );
  }

  selectPriceRange(rangeId: string | null): void {
    this.selectedPriceRange.set(rangeId);
  }

  resetFilters(): void {
    this.selectedCategories.set([]);
    this.selectedPriceRange.set(null);
  }

  addToCart(productId: number): void {
    this.cart.add(String(productId), 1);
  }

  badgeClass(index: number): string {
    const classes = ['bestseller', 'new', 'sale', 'hot'];
    return classes[index % classes.length];
  }

  badgeText(index: number): string {
    const texts = ['Bestseller', 'New', 'Sale', 'Hot'];
    return texts[index % texts.length];
  }

  inventoryState(productId: number): InventoryResponse | 'loading' | 'error' | undefined {
    return this.inventoryMap()[productId];
  }

  inventoryValue(productId: number): InventoryResponse | null {
    const state = this.inventoryMap()[productId];
    return typeof state === 'object' && state !== null ? state : null;
  }

  loadInventory(productId: number): void {
    if (this.inventoryMap()[productId] !== undefined) return;
    this.inventoryMap.update((m) => ({ ...m, [productId]: 'loading' }));

    this.inventoryApi.getInventory(productId).subscribe({
      next: (res) => {
        this.inventoryMap.update((m) => ({ ...m, [productId]: res.data ?? 'error' }));
      },
      error: () => {
        this.inventoryMap.update((m) => ({ ...m, [productId]: 'error' }));
      }
    });
  }
}
