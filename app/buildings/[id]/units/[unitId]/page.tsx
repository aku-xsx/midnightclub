import React from 'react';
import UnitDetailClient from '@/components/UnitDetailClient';

export function generateStaticParams() {
  return [{ id: '_', unitId: '_' }];
}

export default function UnitDetailPage() {
  return React.createElement(UnitDetailClient);
}
