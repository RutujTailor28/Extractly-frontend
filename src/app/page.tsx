"use client";

import React, { useState, useEffect } from 'react';
import { LandingPage } from '../views/LandingPage';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-white" />;
  }

  return <LandingPage />;
}
