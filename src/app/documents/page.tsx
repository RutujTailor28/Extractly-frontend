"use client";

import React, { useState, useEffect } from 'react';
import { DocumentList } from '../../views/DocumentList';

export default function DocumentsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading documents...</div>;
  }

  return <DocumentList />;
}
