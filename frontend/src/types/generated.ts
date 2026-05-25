// Auto-generated from prisma schema. Do not edit.

export interface Application {
  positionId: number
  candidateId: number
  applicationDate: string
  currentInterviewStep: number
  notes?: string
  interviews: Interview[]
}

export interface Candidate {
  firstName: string
  lastName: string
  email: string
  phone?: string
  address?: string
  educations: Education[]
  workExperiences: WorkExperience[]
  resumes: Resume[]
  applications: Application[]
}

export interface Company {
  name: string
  employees: Employee[]
  positions: Position[]
}

export interface Education {
  institution: string
  title: string
  startDate: string
  endDate?: string
  candidateId: number
}

export interface Employee {
  companyId: number
  name: string
  email: string
  role: string
  isActive: boolean
  interviews: Interview[]
}

export interface Interview {
  applicationId: number
  interviewStepId: number
  employeeId: number
  interviewDate: string
  result?: string
  score?: number
  notes?: string
}

export interface InterviewFlow {
  description?: string
  interviewSteps: InterviewStep[]
  positions: Position[]
}

export interface InterviewStep {
  interviewFlowId: number
  interviewTypeId: number
  name: string
  orderIndex: number
  applications: Application[]
  interviews: Interview[]
}

export interface InterviewType {
  name: string
  description?: string
  interviewSteps: InterviewStep[]
}

export interface Position {
  companyId: number
  interviewFlowId: number
  title: string
  description: string
  status: string
  isVisible: boolean
  location: string
  jobDescription: string
  requirements?: string
  responsibilities?: string
  salaryMin?: number
  salaryMax?: number
  employmentType?: string
  benefits?: string
  companyDescription?: string
  applicationDeadline?: string
  contactInfo?: string
  applications: Application[]
}

export interface Resume {
  filePath: string
  fileType: string
  uploadDate: string
  candidateId: number
}

export interface WorkExperience {
  company: string
  position: string
  description?: string
  startDate: string
  endDate?: string
  candidateId: number
}

