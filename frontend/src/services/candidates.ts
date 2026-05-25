import { api } from './api'
import { StageUpdateResponse } from '../types/api'

export const updateCandidateStage = (
  candidateId: number,
  body: { applicationId: number; currentInterviewStep: number }
) => api.put<StageUpdateResponse>(`/candidates/${candidateId}/stage`, body)
