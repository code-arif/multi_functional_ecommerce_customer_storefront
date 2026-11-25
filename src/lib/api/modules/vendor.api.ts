import { apiClient } from '../client';
import {
  VendorApplyPayload,
  VendorApplyResponse,
  VendorRegisterPayload,
  VendorRegisterResponse,
  VendorDocumentUploadResponse,
} from '@/types/vendor';

export const vendorApi = {
  /**
   * Public Self-Service Vendor Registration
   * POST /api/v1/auth/vendor/register
   */
  register(payload: VendorRegisterPayload): Promise<VendorRegisterResponse> {
    return apiClient<VendorRegisterResponse>('auth/vendor/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * Existing logged-in user applies to become a vendor
   * POST /api/v1/vendor/apply
   */
  apply(payload: VendorApplyPayload, token: string): Promise<VendorApplyResponse> {
    return apiClient<VendorApplyResponse>('vendor/apply', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  },

  /**
   * Upload KYC Verification Document (Trade License, NID, etc.)
   * POST /api/v1/vendor/documents
   */
  uploadDocument(
    token: string,
    file: File,
    type: 'trade_license' | 'nid' | 'bin' | 'tin' | 'passport',
    documentNumber?: string
  ): Promise<VendorDocumentUploadResponse> {
    const formData = new FormData();
    formData.append('type', type);
    formData.append('document', file);
    if (documentNumber) {
      formData.append('document_number', documentNumber);
    }

    return apiClient<VendorDocumentUploadResponse>('vendor/documents', {
      method: 'POST',
      token,
      body: formData,
    });
  },

  /**
   * Get authenticated vendor profile
   * GET /api/v1/vendor/profile
   */
  getProfile(token: string) {
    return apiClient('vendor/profile', {
      method: 'GET',
      token,
    });
  },
};
