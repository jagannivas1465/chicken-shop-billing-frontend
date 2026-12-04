import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BillingService } from './services/billing.service';
import { ProductService } from './services/product.service';
import {
  BillResponse, CartItem, CreateBillRequest, PaymentMethod, Product
} from './models/product.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DecimalPipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly billingService = inject(BillingService);

  readonly demoProducts: Product[] = [
    { id: -1, name: 'Whole Broiler', sku: 'DEMO-BROILER', pricePerKg: 240, unit: 'KG', active: true },
    { id: -2, name: 'Country Chicken', sku: 'DEMO-COUNTRY', pricePerKg: 450, unit: 'KG', active: true },
    { id: -3, name: 'Boneless', sku: 'DEMO-BONELESS', pricePerKg: 320, unit: 'KG', active: true },
    { id: -4, name: 'Chicken Breast', sku: 'DEMO-BREAST', pricePerKg: 350, unit: 'KG', active: true },
    { id: -5, name: 'Chicken Legs', sku: 'DEMO-LEGS', pricePerKg: 300, unit: 'KG', active: true },
    { id: -6, name: 'Chicken Wings', sku: 'DEMO-WINGS', pricePerKg: 280, unit: 'KG', active: true }
  ];

  products: Product[] = [];
  cart: CartItem[] = [];
  searchText = '';
  activeCategory = 'All';
  discountPercent = 0;
  paymentMethod: PaymentMethod = 'CASH';
  loadingProducts = true;
  usingDemoProducts = false;
  submittingBill = false;
  message = '';
  messageIsError = false;
  lastBill: BillResponse | null = null;

  ngOnInit(): void {
    this.loadProducts();
  }

  get categories(): string[] {
    return ['All', 'Whole', 'Country', 'Boneless', 'Cuts'];
  }

  get filteredProducts(): Product[] {
    const query = this.searchText.trim().toLowerCase();
    return this.products.filter((product) => {
      const matchesSearch = !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);
      const name = product.name.toLowerCase();
      const matchesCategory = this.activeCategory === 'All' ||
        (this.activeCategory === 'Whole' && name.includes('whole')) ||
        (this.activeCategory === 'Country' && name.includes('country')) ||
        (this.activeCategory === 'Boneless' && name.includes('boneless')) ||
        (this.activeCategory === 'Cuts' &&
          !name.includes('whole') && !name.includes('country') && !name.includes('boneless'));
      return matchesSearch && matchesCategory && product.active;
    });
  }

  get subtotal(): number {
    return this.cart.reduce(
      (sum, item) => sum + item.weightKg * item.product.pricePerKg, 0
    );
  }

  get discountAmount(): number {
    const safePercent = Math.min(100, Math.max(0, Number(this.discountPercent) || 0));
    return this.subtotal * safePercent / 100;
  }

  get total(): number {
    return Math.max(0, this.subtotal - this.discountAmount);
  }

  get totalWeight(): number {
    return this.cart.reduce((sum, item) => sum + item.weightKg, 0);
  }

  loadProducts(): void {
    this.loadingProducts = true;
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.usingDemoProducts = false;
        this.loadingProducts = false;
      },
      error: () => {
        this.products = [...this.demoProducts];
        this.usingDemoProducts = true;
        this.loadingProducts = false;
      }
    });
  }

  selectCategory(category: string): void {
    this.activeCategory = category;
  }

  addToCart(product: Product): void {
    const existing = this.cart.find((item) => item.product.id === product.id);
    if (existing) {
      existing.weightKg = this.roundWeight(existing.weightKg + 0.5);
    } else {
      this.cart = [...this.cart, { product, weightKg: 0.5 }];
    }
    this.clearMessage();
  }

  updateWeight(item: CartItem, value: number): void {
    if (!Number.isFinite(value) || value <= 0) {
      this.removeFromCart(item);
      return;
    }
    item.weightKg = this.roundWeight(Math.min(value, 100));
  }

  removeFromCart(item: CartItem): void {
    this.cart = this.cart.filter((entry) => entry !== item);
  }

  setPaymentMethod(method: PaymentMethod): void {
    this.paymentMethod = method;
  }

  completeSale(): void {
    if (this.cart.length === 0 || this.submittingBill) {
      return;
    }

    if (this.cart.some((item) => item.product.id < 0)) {
      this.showMessage(
        'You are using sample products. Start the backend and add products through the Product API before creating a bill.',
        true
      );
      return;
    }

    const request: CreateBillRequest = {
      items: this.cart.map((item) => ({
        productId: item.product.id,
        weightKg: item.weightKg
      })),
      paymentMethod: this.paymentMethod,
      discountAmount: Number(this.discountAmount.toFixed(2))
    };

    this.submittingBill = true;
    this.clearMessage();

    this.billingService.createBill(request).subscribe({
      next: (bill) => {
        this.lastBill = bill;
        this.cart = [];
        this.discountPercent = 0;
        this.submittingBill = false;
        this.showMessage(`Bill ${bill.invoiceNumber} created successfully.`, false);
        this.loadProducts();
      },
      error: (error: HttpErrorResponse) => {
        this.submittingBill = false;
        const detail = error.status === 0
          ? 'Cannot reach the backend. Check that Spring Boot is running on port 8080.'
          : error.status === 404
            ? 'The billing API is not implemented in the backend yet. We will add it in the next backend milestone.'
            : error.error?.message ?? 'Unable to create the bill. Please check the backend logs.';
        this.showMessage(detail, true);
      }
    });
  }

  private roundWeight(value: number): number {
    return Math.round(value * 1000) / 1000;
  }

  private showMessage(message: string, isError: boolean): void {
    this.message = message;
    this.messageIsError = isError;
  }

  private clearMessage(): void {
    this.message = '';
    this.messageIsError = false;
  }
}
