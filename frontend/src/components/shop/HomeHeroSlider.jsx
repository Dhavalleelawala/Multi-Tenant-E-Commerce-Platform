import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function slideHref(slide) {
  if (slide.linkUrl) return slide.linkUrl;
  if (slide.category?.slug) return `/customer/products?category=${slide.category.slug}`;
  return "/customer/products";
}

/**
 * Flipkart-style hero carousel driven by admin/vendor banner CMS.
 */
const HomeHeroSlider = ({ slides = [] }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) {
    return (
      <section className="shop-hero-slider shop-hero-slider--fallback">
        <div className="shop-hero-slide-content">
          <h1>Big Billion Style Deals</h1>
          <p>Top brands. Huge discounts. Shop by category across the marketplace.</p>
          <Link className="shop-btn shop-btn-primary" to="/customer/products">
            Shop Now
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="shop-hero-slider" aria-roledescription="carousel">
      {slides.map((slide, i) => (
        <Link
          key={slide._id || i}
          to={slideHref(slide)}
          className={`shop-hero-slide ${i === index ? "is-active" : ""}`}
          aria-hidden={i !== index}
          tabIndex={i === index ? 0 : -1}
        >
          {slide.image?.url ? (
            <img src={slide.image.url} alt={slide.title} />
          ) : null}
          <div className="shop-hero-slide-content">
            {slide.badgeText ? (
              <span className="shop-hero-badge">{slide.badgeText}</span>
            ) : null}
            <h1>{slide.title}</h1>
            {slide.subtitle ? <p>{slide.subtitle}</p> : null}
          </div>
        </Link>
      ))}

      {slides.length > 1 ? (
        <>
          <button
            type="button"
            className="shop-hero-nav shop-hero-nav--prev"
            aria-label="Previous slide"
            onClick={() =>
              setIndex((prev) => (prev - 1 + slides.length) % slides.length)
            }
          >
            <i className="fa-solid fa-chevron-left" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="shop-hero-nav shop-hero-nav--next"
            aria-label="Next slide"
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
          >
            <i className="fa-solid fa-chevron-right" aria-hidden="true" />
          </button>
          <div className="shop-hero-dots">
            {slides.map((slide, i) => (
              <button
                key={slide._id || i}
                type="button"
                className={i === index ? "is-active" : ""}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
};

export default HomeHeroSlider;
