'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

/**
 * Legacy /wishlist route now lives inside /my-account?tab=wishlist.
 * Redirects seamlessly so bookmarks and deep links continue working.
 */
export default function WishlistRedirectPage() {
  const router = useRouter();

  React.useEffect(() => {
    router.replace('/my-account?tab=wishlist');
  }, [router]);

  return (
    <div className="bg-surface-gray min-h-[50vh] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
