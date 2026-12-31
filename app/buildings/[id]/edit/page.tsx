import React from 'react';
import EditBuildingClient from '@/components/EditBuildingClient';

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default function EditBuildingPage() {
  return React.createElement(EditBuildingClient);
}
