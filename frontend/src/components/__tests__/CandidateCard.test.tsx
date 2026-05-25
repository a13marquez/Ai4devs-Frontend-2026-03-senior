import React from 'react'
import { render, screen } from '@testing-library/react'
import { DndContext } from '@dnd-kit/core'
import CandidateCard from '../CandidateCard'

const renderWithDnd = (ui: React.ReactElement) =>
  render(<DndContext>{ui}</DndContext>)

describe('CandidateCard', () => {
  const defaultProps = {
    id: 1,
    fullName: 'John Doe',
    averageScore: 85,
    applicationId: 10,
    stepId: 1,
  }

  it('renders fullName correctly', () => {
    renderWithDnd(<CandidateCard {...defaultProps} />)
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('renders averageScore when > 0', () => {
    renderWithDnd(<CandidateCard {...defaultProps} />)
    expect(screen.getByText('Puntuación: 85')).toBeInTheDocument()
  })

  it('renders "--" when averageScore is 0', () => {
    renderWithDnd(<CandidateCard {...defaultProps} averageScore={0} />)
    expect(screen.getByText('--')).toBeInTheDocument()
  })

  it('is draggable', () => {
    renderWithDnd(<CandidateCard {...defaultProps} />)
    const card = screen.getByLabelText('Candidato: John Doe')
    expect(card).toBeInTheDocument()
    expect(card.getAttribute('role')).toBe('button')
  })
})
