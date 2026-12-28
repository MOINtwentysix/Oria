import React from 'react';
import { LegalDocumentScreen } from '@/components/LegalDocumentScreen';
import { PRIVACY_POLICY } from '@/constants/legal';

export default function PrivacyScreen() {
  return <LegalDocumentScreen doc={PRIVACY_POLICY} />;
}
