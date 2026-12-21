import { memo } from 'react';
import { Carousel, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/core/constants/appConstants';

interface HeroSlide {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly badge: string;
  readonly bgClass: string;
}

const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'electronics-fest',
    title: 'Big Electronics Fest — Up to 45% Off',
    subtitle: 'Smartphones, laptops, audio & accessories from top brands.',
    badge: 'LIMITED TIME',
    bgClass: 'bg-primary',
  },
  {
    id: 'fashion-sale',
    title: 'Season Style Refresh — Starting ₹499',
    subtitle: 'Trending apparel, footwear & everyday essentials.',
    badge: 'NEW SEASON',
    bgClass: 'bg-dark',
  },
  {
    id: 'home-upgrade',
    title: 'Smart Home & Kitchen Appliances',
    subtitle: 'Upgrade your living space with no-cost EMI & fast delivery.',
    badge: 'BESTSELLERS',
    bgClass: 'bg-success',
  },
];

export const HeroCarousel = memo(function HeroCarousel() {
  return (
    <Carousel className="shadow-sm rounded overflow-hidden my-3">
      {HERO_SLIDES.map((slide) => (
        <Carousel.Item key={slide.id} interval={4500}>
          <div className={`${slide.bgClass} text-white py-5 px-4`}>
            <Container className="py-3 py-md-4">
              <span className="badge bg-warning text-dark mb-2">{slide.badge}</span>
              <h2 className="fw-bold display-6 mb-2">{slide.title}</h2>
              <p className="lead opacity-75 mb-4">{slide.subtitle}</p>
              <Link to={ROUTE_PATHS.PRODUCTS} className="btn btn-light fw-semibold text-primary px-4">
                Shop Now
              </Link>
            </Container>
          </div>
        </Carousel.Item>
      ))}
    </Carousel>
  );
});
