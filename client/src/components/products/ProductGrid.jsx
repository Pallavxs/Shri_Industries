import React from 'react';
import ProductCard from './ProductCard';
import { ProductCardSkeleton } from '../common/LoadingSkeleton';
import EmptyState from '../common/EmptyState';
import ErrorState from '../common/ErrorState';

export default function ProductGrid({
  products = [],
  loading = false,
  error = '',
  onRetry,
  onReset,
  columns = 4,
  view = 'grid',
}) {
  if (loading) {
    return <ProductCardSkeleton count={columns === 3 ? 6 : 8} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title="No matching products found"
        description="Try clearing your search term or selecting a different category."
        actionLabel={onReset ? 'Reset Filters' : undefined}
        onAction={onReset}
      />
    );
  }

  if (view === 'list') {
    return (
      <div className="space-y-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} view="list" />
        ))}
      </div>
    );
  }

  const gridCols =
    columns === 3
      ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className={gridCols}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} view="grid" />
      ))}
    </div>
  );
}
