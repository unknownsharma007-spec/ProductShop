import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { Product } from '@app/models/product.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.scss'],
})
export class ProductCardComponent implements OnInit {
  @Input() product!: Product;
  @Input() isEditing: boolean = false;
  @Input() editForm: FormGroup | undefined;

  @Output() editStart = new EventEmitter<Product>();
  @Output() editCancel = new EventEmitter<number>();
  @Output() editSave = new EventEmitter<Product>();

  displayPrice: string = '';
  discountedPrice: string = '';
  imageLoadError: boolean = false;

  ngOnInit(): void {
    this.calculatePrices();
  }

  /**
   * Calculate display prices with discount
   */
  calculatePrices(): void {
    this.displayPrice = this.product.price.toFixed(2);
    const discountAmount = (this.product.price * this.product.discountPercentage) / 100;
    this.discountedPrice = (this.product.price - discountAmount).toFixed(2);
  }

  /**
   * Start editing the product
   */
  onEditClick(): void {
    this.editStart.emit(this.product);
  }

  /**
   * Cancel editing
   */
  onCancelClick(): void {
    this.editCancel.emit(this.product.id);
  }

  /**
   * Save edit
   */
  onSaveClick(): void {
    this.editSave.emit(this.product);
  }

  /**
   * Get rating color based on value
   */
  getRatingClass(): string {
    if (this.product.rating >= 4.5) {
      return 'rating-excellent';
    } else if (this.product.rating >= 4) {
      return 'rating-good';
    } else if (this.product.rating >= 3) {
      return 'rating-average';
    } else {
      return 'rating-poor';
    }
  }

  /**
   * Handle image loading errors
   */
  onImageError(): void {
    this.imageLoadError = true;
  }
}
