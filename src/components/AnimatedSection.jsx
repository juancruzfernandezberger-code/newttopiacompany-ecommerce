import { useEffect, useRef, useState } from 'react';

const AnimatedSection = ({ children, animation = 'fade-up', delay = 0, className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setIsVisible(true);
          }, delay);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [delay]);

  const animations = {
    'fade-up': isVisible ? 'animate-fade-in-up opacity-100' : 'opacity-0 translate-y-10',
    'fade-down': isVisible ? 'animate-fade-in-down opacity-100' : 'opacity-0 -translate-y-10',
    'fade-left': isVisible ? 'animate-fade-in-left opacity-100' : 'opacity-0 translate-x-10',
    'fade-right': isVisible ? 'animate-fade-in-right opacity-100' : 'opacity-0 -translate-x-10',
    'scale': isVisible ? 'animate-scale-in opacity-100 scale-100' : 'opacity-0 scale-90',
    'rotate': isVisible ? 'animate-rotate-in opacity-100 rotate-0' : 'opacity-0 rotate-12'
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${animations[animation]} ${className}`}
    >
      {children}
    </div>
  );
};

export default AnimatedSection;