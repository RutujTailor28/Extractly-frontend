"use client";

import React, { useState, useEffect } from 'react';
import { SettingsPage } from '../../views/SettingsPage';

export default function SettingsRoutePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading settings...</div>;
  }

  return <SettingsPage />;
}
