import clientApi from './clientAxiosClient';
import type { ApiResponse } from '../types/api';
import type {
  ApproveProposalResponseData,
  ClientPortalProjectData,
  ConfirmHandoverResponseData,
} from '../types/client';

export const clientPortalService = {
  getProjectByToken(
    magicToken: string
  ): Promise<ApiResponse<ClientPortalProjectData>> {
    return clientApi.get(`/p/${encodeURIComponent(magicToken)}`);
  },

  approveProposal(
    magicToken: string,
    client_comment?: string
  ): Promise<ApiResponse<ApproveProposalResponseData>> {
    return clientApi.post(`/p/${encodeURIComponent(magicToken)}/approve`, {
      client_comment: client_comment?.trim() || undefined,
    });
  },

  confirmHandover(
    magicToken: string,
    otp_code?: string
  ): Promise<ApiResponse<ConfirmHandoverResponseData>> {
    return clientApi.post(
      `/p/${encodeURIComponent(magicToken)}/confirm-handover`,
      { otp_code: otp_code?.trim() || undefined }
    );
  },
};
