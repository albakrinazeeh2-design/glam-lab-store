import { useState, useEffect, useCallback } from 'react';
import { useToast } from './use-toast';

const WISHLIST_KEY = 'glamlab_wishlist';

export function useWishlist() {
  const [wishlist, setWishlist] = useState<number[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const stored = localStorage.getItem(WISHLIST_KEY);
    if (stored) {
      try {
        setWishlist(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse wishlist', e);
      }
    }
  }, []);

  const toggleWishlist = useCallback((productId: number, productName: string) => {
    setWishlist(prev => {
      const isFav = prev.includes(productId);
      const next = isFav ? prev.filter(id => id !== productId) : [...prev, productId];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      
      toast({
        title: isFav ? "تمت الإزالة من المفضلة" : "تمت الإضافة للمفضلة",
        description: `${productName} ${isFav ? 'تمت إزالته من' : 'أضيف إلى'} قائمة رغباتك.`,
        duration: 3000,
      });
      
      return next;
    });
  }, [toast]);

  const isInWishlist = useCallback((productId: number) => {
    return wishlist.includes(productId);
  }, [wishlist]);

  return { wishlist, toggleWishlist, isInWishlist };
}
