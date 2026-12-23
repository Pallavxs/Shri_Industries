import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { productService } from '../services/productService';
import CategoryCard from '../components/common/CategoryCard';
import CTASection from '../components/common/CTASection';
import ThreeDBackground from '../components/three/ThreeDBackground';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import usePageTitle from '../hooks/usePageTitle';

export default function Categories() {
  usePageTitle(
    'Product Categories',
    'Explore Shri Industries detergent and cleaning product categories.'
  );

  const [categories, setCategories] = useState([]);
  const [countsByCat, setCountsByCat] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, prodRes] = await Promise.all([
        productService.getCategories(),
        productService.getProducts({ limit: 50 }),
      ]);
      setCategories(catRes.data.categories || []);
      const counts = {};
      for (const p of prodRes.data.products || []) {
        const cid = p.category?._id || p.category;
        if (cid) counts[cid] = (counts[cid] || 0) + 1;
      }
      setCountsByCat(counts);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load product categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <div className="pb-16">
      {/* Category Hero */}
      <section className="relative overflow-hidden bg-limelight-hero text-[#17243A]">
        <ThreeDBackground compact />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs font-bold text-[#082C59]">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[#D71920]">Categories</span>
          </nav>
          <h1 className="mt-4 font-heading text-3xl font-extrabold text-white drop-shadow-sm sm:text-5xl">
            Explore Our Product Categories
          </h1>
          <p className="mt-3 max-w-2xl text-base font-medium text-[#17243A]">
            Find the right cleaning solution for your everyday needs.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {loading ? (
          <LoadingSpinner text="Loading categories..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadCategories} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => (
              <CategoryCard
                key={cat._id}
                category={cat}
                index={idx}
                productCount={countsByCat[cat._id]}
              />
            ))}
          </div>
        )}
      </div>

      <CTASection />
    </div>
  );
}
