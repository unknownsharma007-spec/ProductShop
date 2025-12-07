# Product Search & Filter Application

A modern, type-safe Angular application featuring a responsive product search interface with infinite scroll, real-time filtering, and inline editing capabilities.

## Features

✨ **Key Features:**

- 🔍 **Real-time Search** - Instant product search with debounced input (300ms)
- ♾️ **Infinite Scroll** - Seamlessly load more products as you scroll
- 📋 **Reactive Forms** - Type-safe form controls for search and filtering
- 🎯 **Signals-Based State Management** - Modern Angular signals for reactive updates
- ✏️ **Inline Editing** - Edit product details directly in the UI
- 💾 **Form Validation** - Built-in reactive form validation
- 🎨 **Beautiful UI** - Modern gradient design with smooth animations
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- ♿ **Accessibility** - ARIA labels and keyboard navigation support
- 🚀 **Performance Optimized** - Efficient rendering with signals and smart pagination

## Technology Stack

- **Angular 18** - Standalone components architecture
- **TypeScript** - Full type safety
- **RxJS** - Reactive programming with operators (debounce, takeUntil)
- **Angular Reactive Forms** - Type-safe form handling
- **Angular Signals** - Modern reactive state management
- **ngx-infinite-scroll** - Infinite scroll implementation
- **SCSS** - Advanced styling with variables and nesting
- **DummyJSON API** - Mock product data

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   └── product-card/
│   │       ├── product-card.component.ts
│   │       ├── product-card.component.html
│   │       └── product-card.component.scss
│   ├── models/
│   │   └── product.model.ts          # Type definitions
│   ├── services/
│   │   └── product.service.ts        # API integration
│   ├── app.component.ts              # Main component
│   ├── app.component.html            # Main template
│   └── app.component.scss            # Main styles
├── main.ts                           # Application bootstrap
├── styles.scss                       # Global styles
└── index.html                        # Root HTML
```

## Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm 9+ or yarn

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Open in Browser**
   Navigate to `http://localhost:4200` in your web browser

4. **Build for Production**
   ```bash
   npm run build
   ```

## Usage Guide

### Search & Filter
- Type in the search box to find products by name
- Search is debounced (300ms) for optimal performance
- Results update instantly in the product grid

### Infinite Scroll
- Automatically loads more products as you scroll down
- ~2 viewport distances before bottom triggers loading
- Displays loading spinner while fetching data
- Shows "No more products" message when all items are loaded

### Inline Editing
1. Click the **Edit** button on any product card
2. Modify the product details:
   - Title
   - Description
   - Price
   - Stock quantity
   - Rating
3. Click **Save** to confirm changes
4. Click **Cancel** to discard changes

### Product Information Display
- **Category** - Product category badge
- **Rating** - Color-coded rating indicator (excellent/good/average/poor)
- **Description** - First 3 lines of product description
- **Stock** - Current stock level (red highlight if < 5 units)
- **Price** - Original price with discount percentage
- **Tags** - Related product tags
- **Discount** - Percentage off badge (if applicable)

## API Integration

### Data Source
- **API Base URL**: `https://dummyjson.com`

### Endpoints Used

1. **Get All Products**
   ```
   GET /products?skip=0&limit=20
   ```

2. **Search Products**
   ```
   GET /products/search?q=laptop&skip=0&limit=20
   ```

3. **Get by Category**
   ```
   GET /products/category/{category}?skip=0&limit=20
   ```

### Response Schema
```typescript
interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  // ... additional fields
}
```

## Advanced Features

### Signals & Reactivity
The application uses Angular Signals for state management:

```typescript
// Product list signal
private products = signal<Product[]>([]);

// Computed signal for derived state
hasMoreProducts = computed(() => {
  const skip = this.currentPage() * this.pageSize();
  return skip + this.pageSize() <= this.totalItems();
});
```

### Reactive Forms
Type-safe form controls for search and editing:

```typescript
this.searchForm = this.fb.group({
  searchInput: [''],
});

// Edit form with validation
this.editForms.set(
  product.id,
  this.fb.group({
    title: [product.title],
    price: [product.price],
    // ... other fields
  })
);
```

### Memory Management
- Proper RxJS subscription cleanup with `takeUntil`
- OnDestroy lifecycle hook for resource cleanup
- Debounced search to prevent excessive API calls

## Performance Considerations

1. **Debounced Search** - 300ms delay prevents excessive API calls
2. **Infinite Scroll Throttle** - 500ms throttle on scroll events
3. **Smart Pagination** - Load 20 items per request
4. **Signal-based Updates** - Efficient change detection
5. **Lazy Loading** - Products load on demand

## Styling & Customization

### Color Scheme
- **Primary**: `#667eea` (Purple-Blue)
- **Secondary**: `#764ba2` (Purple)
- **Success**: `#4caf50` (Green)
- **Error**: `#f44336` (Red)

### Responsive Breakpoints
- **Desktop**: > 768px
- **Tablet**: 480px - 768px
- **Mobile**: < 480px

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Android)

## Development Tips

### Hot Module Replacement
Changes are automatically reloaded in development mode.

### Console Debugging
- API errors are logged to console
- Network requests are visible in DevTools
- Component state can be inspected via Angular DevTools

### TypeScript Strict Mode
The project enforces strict TypeScript checking for type safety.

## Known Limitations

1. **Mock API** - DummyJSON API is for demonstration only
2. **Client-side Editing** - Changes are not persisted to server
3. **Pagination** - Skip-based pagination (no cursor support)
4. **Search** - Basic text search (no advanced filters)

## Future Enhancements

- [ ] Server-side persistence for edits
- [ ] Advanced filtering by category, price range
- [ ] Favorites/wishlist functionality
- [ ] Product comparison feature
- [ ] Image gallery with zoom
- [ ] User authentication
- [ ] Dark mode support
- [ ] Pagination controls (first/last/specific page)
- [ ] Sorting options (name, price, rating)
- [ ] Filter history/recent searches

## Troubleshooting

### Products Not Loading
1. Check network connectivity
2. Verify API is accessible: `https://dummyjson.com/products`
3. Check browser console for errors
4. Clear browser cache and reload

### Infinite Scroll Not Working
1. Verify `ngx-infinite-scroll` is installed
2. Check window height and scroll container
3. Ensure `scrolled` event is properly bound
4. Check throttle/distance settings

### Inline Editing Not Saving
1. Verify form is valid (all required fields filled)
2. Check browser console for errors
3. Ensure product object is properly updated
4. Verify FormGroup bindings are correct

## License

This project is provided as-is for educational and demonstration purposes.

## Contact & Support

For questions or issues, please refer to the Angular documentation and DummyJSON API docs.

---

**Last Updated**: December 2024  
**Angular Version**: 18.x  
**Node Version**: 18+
