"use client";

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const foodImages = [
  {
    url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1920&q=80',
    title: 'Fresh Salad Bowl',
  },
  {
    url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1920&q=80',
    title: 'Gourmet Pizza',
  },
  {
    url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&q=80',
    title: 'Healthy Breakfast',
  },
  {
    url: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=1920&q=80',
    title: 'Pancakes',
  },
  {
    url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=1920&q=80',
    title: 'Colorful Bowl',
  },
  {
    url: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=1920&q=80',
    title: 'Grilled Vegetables',
  },
];

export default function FoodCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % foodImages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 1, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <img
            src={foodImages[currentIndex].url}
            alt={foodImages[currentIndex].title}
            className="w-full h-full object-cover"
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}