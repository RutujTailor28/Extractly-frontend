"use client";

import React, { useState, useEffect } from 'react';
import { DeveloperApiPage } from '../../views/DeveloperApiPage';

export default function ApiRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading API settings...</div>;
  }

  return <DeveloperApiPage />;
}
