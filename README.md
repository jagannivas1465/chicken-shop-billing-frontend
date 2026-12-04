# Chicken Shop Billing — Frontend

Angular frontend for a real-world chicken shop point-of-sale (POS) and billing application.

## Technology
- Angular 22 (standalone components)
- TypeScript, SCSS, RxJS
- Angular HttpClient
- Backend: Java 21 + Spring Boot + PostgreSQL

Angular 22 is selected because it is actively supported. Use Node.js 22.22.3+ or 24.15.0+.

## Run locally
```bash
npm install
npm start
```

Open http://localhost:4200.

Build for production:
```bash
npm run build
```

## First milestone — POS billing screen
- Loads product catalogue from `GET http://localhost:8080/api/products`
- Uses clearly labelled sample products if the backend is offline
- Search and category filtering
- Add products to cart and edit weight in kilograms
- Automatic line totals, subtotal, discount and payable amount
- Cash, UPI and card selection
- Checkout service prepared for `POST /api/bills`

The backend bill endpoint is not implemented yet. Checkout will show an explicit message until that backend milestone is added. Sample catalogue items cannot be submitted as real bills.

## API contract

Product response expected by the UI:
```json
[
  {
    "id": 1,
    "name": "Broiler Chicken",
    "sku": "CHK-BROILER",
    "pricePerKg": 240.00,
    "unit": "KG",
    "active": true
  }
]
```

Planned bill request:
```json
{
  "items": [
    { "productId": 1, "weightKg": 0.5 }
  ],
  "paymentMethod": "CASH",
  "discountAmount": 0
}
```

The backend must recalculate every price and total, check stock, and save bill, payment and stock updates in one database transaction. Frontend calculations are only a preview.

Change the API URL in `src/environments/environment.ts` when required.

## Related backend
https://github.com/jagannivas1465/documentManager
