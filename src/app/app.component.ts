import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { debounceTime, Subject, takeUntil } from 'rxjs';

import { Product, ProductsResponse } from '@app/models/product.model';
import { ProductService } from '@app/services/product.service';
import { ProductCardComponent } from '@app/components/product-card/product-card.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    HttpClientModule,
    InfiniteScrollModule,
    ProductCardComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  // Signals for reactive state management
  private products = signal<Product[]>([]);
  private loading = signal<boolean>(false);
  private error = signal<string | null>(null);
  private currentPage = signal<number>(0);
  totalItems = signal<number>(0);
  private pageSize = signal<number>(20);
  private searchQuery = signal<string>('');
  private editingProductId = signal<number | null>(null);

  // Computed signals
  hasMoreProducts = computed(() => {
    const skip = this.currentPage() * this.pageSize();
    return skip + this.pageSize() <= this.totalItems();
  });

  displayedProducts = computed(() => this.products());
  isLoading = computed(() => this.loading());
  errorMessage = computed(() => this.error());

  // Form and subjects
  searchForm!: FormGroup;
  editForms: Map<number, FormGroup> = new Map();
  private destroy$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();
  private lastQuery: string = '';

  constructor(
    private productService: ProductService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initializeSearchForm();
    this.setupSearchListener();
    this.loadInitialProducts();
  }

  /**
   * Initialize the search form
   */
  private initializeSearchForm(): void {
    this.searchForm = this.fb.group({
      searchInput: [''],
    });
  }

  /**
   * Setup search listener with debounce
   */
  private setupSearchListener(): void {
    this.searchSubject$
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$)
      )
      .subscribe((query: string) => {
        this.lastQuery = query;
        this.resetPagination();
        this.performSearch(query);
      });
  }

  /**
   * Handle search input changes
   */
  onSearchChange(query: string): void {
    this.searchSubject$.next(query);
  }

  /**
   * Load initial products
   */
  private loadInitialProducts(): void {
    this.loading.set(true);
    this.productService
      .getProducts(0, this.pageSize())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ProductsResponse) => {
          this.products.set(response.products);
          this.totalItems.set(response.total);
          this.loading.set(false);
        },
        error: (err: any) => {
          this.error.set('Failed to load products');
          this.loading.set(false);
          console.error('Error loading products:', err);
        },
      });
  }

  /**
   * Perform search based on query
   */
  private performSearch(query: string): void {
    if (!query || query.trim() === '') {
      this.loadInitialProducts();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.productService
      .searchProducts(query, 0, this.pageSize())
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ProductsResponse) => {
          this.products.set(response.products);
          this.totalItems.set(response.total);
          this.searchQuery.set(query);
          this.loading.set(false);
        },
        error: (err: any) => {
          this.error.set('Failed to search products');
          this.loading.set(false);
          console.error('Error searching products:', err);
        },
      });
  }

  /**
   * Load more products for infinite scroll
   */
  onLoadMore(): void {
    if (!this.hasMoreProducts() || this.loading()) {
      return;
    }

    this.currentPage.set(this.currentPage() + 1);
    const skip = this.currentPage() * this.pageSize();
    const query = this.lastQuery;

    this.loading.set(true);

    const request = query && query.trim() !== ''
      ? this.productService.searchProducts(query, skip, this.pageSize())
      : this.productService.getProducts(skip, this.pageSize());

    request
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: ProductsResponse) => {
          this.products.set([...this.products(), ...response.products]);
          this.loading.set(false);
        },
        error: (err: any) => {
          this.error.set('Failed to load more products');
          this.loading.set(false);
          console.error('Error loading more products:', err);
        },
      });
  }

  /**
   * Reset pagination
   */
  private resetPagination(): void {
    this.currentPage.set(0);
    this.totalItems.set(0);
  }

  /**
   * Start inline editing for a product
   */
  startEdit(product: Product): void {
    this.editingProductId.set(product.id);
    if (!this.editForms.has(product.id)) {
      this.editForms.set(
        product.id,
        this.fb.group({
          title: [product.title],
          description: [product.description],
          price: [product.price],
          stock: [product.stock],
          rating: [product.rating],
        })
      );
    }
  }

  /**
   * Cancel inline editing
   */
  cancelEdit(productId: number): void {
    this.editingProductId.set(null);
    this.editForms.delete(productId);
  }

  /**
   * Save inline edit
   */
  saveEdit(product: Product): void {
    const editForm = this.editForms.get(product.id);
    if (editForm && editForm.valid) {
      const formValue = editForm.value;
      const updatedProducts = this.products().map((p: Product) => {
        if (p.id === product.id) {
          return { ...p, ...formValue };
        }
        return p;
      });
      this.products.set(updatedProducts);
      this.editingProductId.set(null);
      this.editForms.delete(product.id);
    }
  }

  /**
   * Get edit form for a product
   */
  getEditForm(productId: number): FormGroup | undefined {
    return this.editForms.get(productId);
  }

  /**
   * Check if a product is being edited
   */
  isEditing(productId: number): boolean {
    return this.editingProductId() === productId;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.searchSubject$.complete();
  }
}
