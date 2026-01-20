import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { X, Gift, TrendingUp, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const slides = [
  {
    id: 1,
    title: "Exclusive DHA Phase 8 Deal",
    subtitle: "Limited Time Offer",
    description: "Get 15% discount on all luxury apartments in DHA Phase 8",
    badge: "15% OFF",
    bgColor: "bg-gradient-to-r from-purple-600 to-purple-700",
    icon: Gift,
    cta: "View Properties",
    link: "Properties?location=DHA Phase 8"
  },
  {
    id: 2,
    title: "Zero Commission Sale",
    subtitle: "Agent Commission Waived",
    description: "Buy your dream home without any agent commission charges",
    badge: "0% Commission",
    bgColor: "bg-gradient-to-r from-amber-500 to-amber-600",
    icon: TrendingUp,
    cta: "Learn More",
    link: "Properties"
  },
  {
    id: 3,
    title: "Premium Member Benefits",
    subtitle: "Join Our VIP Club",
    description: "Exclusive access to off-market properties and priority viewing",
    badge: "VIP Access",
    bgColor: "bg-gradient-to-r from-blue-600 to-blue-700",
    icon: Star,
    cta: "Join Now",
    link: "Register"
  }
];

export default function PromoSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isPaused]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const currentSlideData = slides[currentSlide];

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="relative h-48 sm:h-56">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.5 }}
            className={`absolute inset-0 ${currentSlideData.bgColor}`}
          >
            <div className="container mx-auto px-4 h-full flex items-center">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-white">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <currentSlideData.icon className="w-8 h-8" />
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold">
                        {currentSlideData.title}
                      </h3>
                      <p className="text-sm opacity-90">{currentSlideData.subtitle}</p>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base opacity-95 max-w-lg">
                    {currentSlideData.description}
                  </p>
                </div>
                <Button 
                  size="lg"
                  className="bg-white text-gray-900 hover:bg-gray-100 rounded-full px-6 font-semibold shadow-xl"
                  onClick={() => window.location.href = currentSlideData.link}
                >
                  {currentSlideData.cta}
                </Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors z-10"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7 7" />
          </svg>
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors z-10"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              currentSlide === index 
                ? 'bg-white w-8' 
                : 'bg-white/50 hover:bg-white/70'
            }`}
          />
        ))}
      </div>

      <div className="absolute top-4 right-4">
        <span className="bg-white text-gray-900 px-3 py-1 rounded-full text-xs font-bold shadow-lg">
          {currentSlideData.badge}
        </span>
      </div>
    </div>
  );
}
