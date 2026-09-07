"use client";

import React, { useState, useEffect } from 'react';
import { ReviewQueuePage } from '../../views/ReviewQueuePage';

export default function ReviewPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading review queue...</div>;
  }

  return <ReviewQueuePage />;
}
