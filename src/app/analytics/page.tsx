"use client";

import React, { useState, useEffect } from 'react';
import { AnalyticsPage } from '../../views/AnalyticsPage';

export default function AnalyticsRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading analytics...</div>;
  }

  return <AnalyticsPage />;
}
