import React from 'react';
import SaleDetailClient from '@/components/SaleDetailClient';

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default function SaleDetailPage() {
  return React.createElement(SaleDetailClient);
}
