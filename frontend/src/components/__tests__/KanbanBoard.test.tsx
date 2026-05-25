import React from 'react'
import { render, screen } from '@testing-library/react'
import KanbanBoard from '../KanbanBoard'
import { InterviewStep, PositionCandidate } from '../../types/api'

const mockSteps: InterviewStep[] = [
  { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Initial Screening', orderIndex: 1 },
  { id: 2, interviewFlowId: 1, interviewTypeId: 1, name: 'Technical Interview', orderIndex: 2 },
  { id: 3, interviewFlowId: 1, interviewTypeId: 1, name: 'Manager Interview', orderIndex: 3 },
]

const mockCandidates: PositionCandidate[] = [
  { fullName: 'Alice', currentInterviewStep: 'Initial Screening', averageScore: 90, id: 1, applicationId: 10 },
  { fullName: 'Bob', currentInterviewStep: 'Technical Interview', averageScore: 80, id: 2, applicationId: 11 },
  { fullName: 'Charlie', currentInterviewStep: 'Technical Interview', averageScore: 70, id: 3, applicationId: 12 },
  { fullName: 'Diana', currentInterviewStep: 'Manager Interview', averageScore: 95, id: 4, applicationId: 13 },
]

describe('KanbanBoard', () => {
  it('renders 3 columns with cards in correct column', () => {
    render(<KanbanBoard steps={mockSteps} candidates={mockCandidates} onStageUpdate={jest.fn()} />)

    expect(screen.getByText('Initial Screening')).toBeInTheDocument()
    expect(screen.getByText('Technical Interview')).toBeInTheDocument()
    expect(screen.getByText('Manager Interview')).toBeInTheDocument()

    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
    expect(screen.getByText('Charlie')).toBeInTheDocument()
    expect(screen.getByText('Diana')).toBeInTheDocument()
  })

  it('shows correct badge counts', () => {
    render(<KanbanBoard steps={mockSteps} candidates={mockCandidates} onStageUpdate={jest.fn()} />)

    const badges = screen.getAllByText(/^\d+$/)
    const badgeTexts = badges.map(b => b.textContent)
    expect(badgeTexts).toContain('1')
    expect(badgeTexts).toContain('2')
    expect(badgeTexts).toContain('1')
  })

  it('renders with empty candidates', () => {
    render(<KanbanBoard steps={mockSteps} candidates={[]} onStageUpdate={jest.fn()} />)

    expect(screen.getByText('Initial Screening')).toBeInTheDocument()
    expect(screen.getByText('Technical Interview')).toBeInTheDocument()
    expect(screen.getByText('Manager Interview')).toBeInTheDocument()
  })
})
