import React from 'react';
import BuildingDetailClient from '@/components/BuildingDetailClient';

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default function BuildingDetailPage() {
  return React.createElement(BuildingDetailClient);
}
