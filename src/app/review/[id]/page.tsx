"use client";

import React, { use, useState, useEffect } from 'react';
import { ReviewWorkspace } from '../../../views/ReviewWorkspace';

export default function ReviewWorkspacePage({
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
    return <div className="p-6 text-slate-400 text-xs font-medium">Loading workspace...</div>;
  }

  return <ReviewWorkspace documentId={resolvedParams.id} />;
}
