import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { productService } from '../services/productService';
import ProductForm from './ProductForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    productService
      .getProductBySlug(id)
      .then(({ data }) => setProduct(data.product))
      .catch((err) => setError(err.response?.data?.message || 'Product not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!product || !window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await productService.deleteProduct(product._id);
      toast.success('Product deleted.');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading product..." />;
  if (error || !product) return <ErrorState message={error} />;

  return <ProductForm initialProduct={product} onDelete={handleDelete} />;
}
