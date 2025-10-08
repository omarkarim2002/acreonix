import React from 'react';
import SalePropertyDetail from './SalePropertyDetail';

export default function PublicPropertyView() {
    // This component simply wraps the SalePropertyDetail component.
    // SalePropertyDetail now has logic to handle public and private views.
    return <SalePropertyDetail />;
}