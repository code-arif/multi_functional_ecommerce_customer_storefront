'use client';

import * as React from 'react';
import { VendorOnboardingWizard } from '@/components/modules/vendor';

export default function VendorRegisterPage() {
  return <VendorOnboardingWizard mode="auto" embedded={false} />;
}
