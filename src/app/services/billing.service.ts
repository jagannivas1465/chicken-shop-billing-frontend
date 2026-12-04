import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BillResponse, CreateBillRequest } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private readonly http = inject(HttpClient);

  createBill(request: CreateBillRequest): Observable<BillResponse> {
    return this.http.post<BillResponse>(`${environment.apiUrl}/bills`, request);
  }
}
