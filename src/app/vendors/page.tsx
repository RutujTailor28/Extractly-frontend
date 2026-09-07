"use client";

import React, { useState, useEffect } from 'react';
import { VendorsDirectory } from '../../views/VendorsDirectory';

export default function VendorsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading vendors...</div>;
  }

  return <VendorsDirectory />;
}
