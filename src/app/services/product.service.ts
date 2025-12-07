import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  Product,
  ProductsResponse,
} from '@app/models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly API_BASE_URL = 'https://dummyjson.com/products';

  constructor(private http: HttpClient) {}

  /**
   * Fetch all products with pagination
   */
  getProducts(skip: number = 0, limit: number = 20): Observable<ProductsResponse> {
    let params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString());

    return this.http
      .get<ProductsResponse>(`${this.API_BASE_URL}`, { params })
      .pipe(catchError(this.handleError));
  }

  /**
   * Search products by query
   */
  searchProducts(
    query: string,
    skip: number = 0,
    limit: number = 20
  ): Observable<ProductsResponse> {
    let params = new HttpParams()
      .set('q', query)
      .set('skip', skip.toString())
      .set('limit', limit.toString());

    return this.http
      .get<ProductsResponse>(`${this.API_BASE_URL}/search`, { params })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get product by ID
   */
  getProductById(id: number): Observable<Product> {
    return this.http
      .get<Product>(`${this.API_BASE_URL}/${id}`)
      .pipe(catchError(this.handleError));
  }

  /**
   * Get products by category
   */
  getProductsByCategory(
    category: string,
    skip: number = 0,
    limit: number = 20
  ): Observable<ProductsResponse> {
    let params = new HttpParams()
      .set('skip', skip.toString())
      .set('limit', limit.toString());

    return this.http
      .get<ProductsResponse>(`${this.API_BASE_URL}/category/${category}`, {
        params,
      })
      .pipe(catchError(this.handleError));
  }

  /**
   * Get all available categories
   */
  getCategories(): Observable<string[]> {
    return this.http
      .get<string[]>(`${this.API_BASE_URL}/categories`)
      .pipe(catchError(this.handleError));
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred while fetching products';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }

    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
