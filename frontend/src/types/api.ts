export interface InterviewFlowResponse {
  positionName: string
  interviewFlow: {
    id: number
    description: string | null
    interviewSteps: InterviewStep[]
  }
}

export interface InterviewStep {
  id: number
  interviewFlowId: number
  interviewTypeId: number
  name: string
  orderIndex: number
}

export interface PositionCandidate {
  fullName: string
  currentInterviewStep: string
  averageScore: number
  id: number
  applicationId: number
}

export interface StageUpdateResponse {
  message: string
  data: {
    id: number
    positionId: number
    candidateId: number
    applicationDate: string
    currentInterviewStep: number
    notes: string | null
    interviews: unknown[]
  }
}
