"use client";

import React, { use, useState, useEffect } from 'react';
import { DocumentDetail } from '../../../views/DocumentDetail';

export default function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading document...</div>;
  }

  return <DocumentDetail documentId={resolvedParams.id} />;
}
