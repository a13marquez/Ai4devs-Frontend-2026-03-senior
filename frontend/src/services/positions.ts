import { api } from './api'
import { InterviewFlowResponse, PositionCandidate } from '../types/api'

export const getInterviewFlow = (positionId: number) =>
  api.get<InterviewFlowResponse>(`/position/${positionId}/interviewflow`)

export const getPositionCandidates = (positionId: number) =>
  api.get<PositionCandidate[]>(`/position/${positionId}/candidates`)
