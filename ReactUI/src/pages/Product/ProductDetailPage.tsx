import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useState, type ChangeEvent } from 'react';
import { Alert, Badge, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  ImageGallery,
  Input,
  Loader,
  Rating,
  ReviewCard,
  Select,
  type SelectOption,
  Textarea,
} from '@/components';
import { ROUTE_PATHS } from '@/core/constants/appConstants';
import { formatCurrency } from '@/core/utils/formatUtils';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCart } from '@/features/cart/hooks/useCart';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { useProducts } from '@/features/products/hooks/useProducts';
import { type ReviewFormValues, reviewSchema } from '@/features/products/validation/productSchema';
import { addProductReview, selectReviewsByProduct } from '@/features/reviews/store/reviewSlice';
import { useWishlist } from '@/features/wishlist/hooks/useWishlist';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const RATING_OPTIONS: readonly SelectOption[] = [5, 4, 3, 2, 1].map((n) => ({
  value: n,
  label: `${n} Star${n > 1 ? 's' : ''}`,
}));

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { selectedProduct, isLoading, error, loadProductById } = useProducts();
  const { addOrUpdateItem } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const { notify } = useNotifications();
  const reviews = useAppSelector(selectReviewsByProduct(id || ''));
  const [quantity, setQuantity] = useState<number>(1);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: yupResolver(reviewSchema),
    defaultValues: { rating: 5, title: '', comment: '' },
  });

  useEffect(() => {
    if (id) {
      void loadProductById(id);
    }
  }, [id, loadProductById]);

  const handleQuantityChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQuantity(Math.max(1, Number(e.target.value) || 1));
  };

  const handleAddToCart = async () => {
    if (!selectedProduct) return;
    const added = await addOrUpdateItem(selectedProduct.id, quantity);
    if (added) navigate(ROUTE_PATHS.CART);
  };

  const onSubmitReview = (values: ReviewFormValues) => {
    if (!id) return;
    dispatch(
      addProductReview({
        productId: id,
        review: {
          ...values,
          author: user?.name || 'Customer',
          createdAt: new Date().toISOString(),
        },
      }),
    );
    notify('Thank you for your review!', 'success');
    reset();
  };

  if (isLoading) return <Loader message="Loading product details..." fullPage />;

  if (error || !selectedProduct) {
    return (
      <Container className="py-5">
        <Alert variant="danger">{error || 'Product not found.'}</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Breadcrumb
        items={[
          { label: 'Home', to: ROUTE_PATHS.HOME },
          { label: 'Products', to: ROUTE_PATHS.PRODUCTS },
          { label: selectedProduct.name },
        ]}
      />

      <Card className="border-0 shadow-sm p-3 p-md-4 mb-4">
        <Row className="g-4">
          <Col md={5}>
            <ImageGallery images={[selectedProduct.imageUrl]} alt={selectedProduct.name} />
          </Col>
          <Col md={7}>
            <Badge bg="light" text="dark" className="border mb-2">
              {selectedProduct.categoryName || 'General'}
            </Badge>
            <h3 className="fw-bold">{selectedProduct.name}</h3>
            <div className="mb-3">
              <Rating value={selectedProduct.rating || 4.5} count={reviews.length || 42} />
            </div>
            <h2 className="fw-bold text-primary mb-3">{formatCurrency(selectedProduct.price)}</h2>
            <p className="text-secondary mb-4">{selectedProduct.description}</p>

            <Row className="g-2 align-items-end mb-4" style={{ maxWidth: '340px' }}>
              <Col xs={4}>
                <Form.Label htmlFor="detail-qty" className="small fw-semibold">
                  Qty
                </Form.Label>
                <Form.Control
                  id="detail-qty"
                  type="number"
                  min={1}
                  max={20}
                  value={quantity}
                  onChange={handleQuantityChange}
                />
              </Col>
              <Col xs={8}>
                <Button className="sk-btn-cta w-100 fw-semibold py-2" onClick={() => void handleAddToCart()}>
                  <i className="bi bi-cart-plus me-2" aria-hidden="true" />
                  Add to Cart
                </Button>
              </Col>
            </Row>

            <Button
              variant="outline-secondary"
              onClick={() => toggleItem(selectedProduct)}
            >
              <i
                className={`bi ${
                  isInWishlist(selectedProduct.id) ? 'bi-heart-fill text-danger' : 'bi-heart'
                } me-2`}
                aria-hidden="true"
              />
              {isInWishlist(selectedProduct.id) ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </Button>
          </Col>
        </Row>
      </Card>

      <Row className="g-4">
        <Col lg={7}>
          <h5 className="fw-bold mb-3">Ratings &amp; Reviews ({reviews.length})</h5>
          {reviews.length === 0 ? (
            <Alert variant="light" className="border">
              No reviews yet. Be the first to review this product.
            </Alert>
          ) : (
            reviews.map((rev, idx) => <ReviewCard key={`${rev.createdAt}-${idx}`} review={rev} />)
          )}
        </Col>
        <Col lg={5}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h5 className="fw-bold mb-3">Write a Review</h5>
              <Form onSubmit={handleSubmit(onSubmitReview)} noValidate>
                <Select
                  label="Rating"
                  options={RATING_OPTIONS}
                  error={errors.rating?.message}
                  {...register('rating')}
                />
                <Input
                  label="Title"
                  placeholder="Great value for money"
                  error={errors.title?.message}
                  {...register('title')}
                />
                <Textarea
                  label="Review"
                  placeholder="Share your experience..."
                  error={errors.comment?.message}
                  {...register('comment')}
                />
                <Button type="submit" className="sk-btn-primary w-100">
                  Submit Review
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default ProductDetailPage;
