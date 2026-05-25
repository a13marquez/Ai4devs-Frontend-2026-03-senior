import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import PositionDetail from '../PositionDetail'

const mockFetch = jest.spyOn(global, 'fetch')

interface LocalInterviewFlowResponse {
  positionName: string
  interviewFlow: {
    id: number
    description: string
    interviewSteps: Array<{
      id: number
      interviewFlowId: number
      interviewTypeId: number
      name: string
      orderIndex: number
    }>
  }
}

interface LocalPositionCandidate {
  fullName: string
  currentInterviewStep: string
  averageScore: number
  id: number
  applicationId: number
}

const mockFlowResponse: LocalInterviewFlowResponse = {
  positionName: 'Senior Engineer',
  interviewFlow: {
    id: 1,
    description: 'Standard process',
    interviewSteps: [
      { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Initial Screening', orderIndex: 1 },
      { id: 2, interviewFlowId: 1, interviewTypeId: 1, name: 'Technical Interview', orderIndex: 2 },
    ],
  },
}

const mockCandidatesResponse: LocalPositionCandidate[] = [
  { fullName: 'Alice', currentInterviewStep: 'Initial Screening', averageScore: 90, id: 1, applicationId: 10 },
  { fullName: 'Bob', currentInterviewStep: 'Technical Interview', averageScore: 80, id: 2, applicationId: 11 },
]

const renderPositionDetail = (positionId = '1') =>
  render(
    <MemoryRouter initialEntries={[`/positions/${positionId}`]}>
      <Routes>
        <Route path="/positions/:id" element={<PositionDetail />} />
      </Routes>
    </MemoryRouter>
  )

describe('PositionDetail', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('fetches both endpoints in parallel on mount', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, headers: { get: () => 'application/json' } as unknown as Headers, json: async () => mockFlowResponse } as Response)
      .mockResolvedValueOnce({ ok: true, headers: { get: () => 'application/json' } as unknown as Headers, json: async () => mockCandidatesResponse } as Response)

    renderPositionDetail()

    await waitFor(() => {
      expect(screen.getByText('Senior Engineer')).toBeInTheDocument()
    })

    expect(mockFetch).toHaveBeenCalledTimes(2)
  })

  it('shows loading spinner initially', () => {
    mockFetch.mockResolvedValue(new Promise(() => {})) as jest.Mock

    renderPositionDetail()

    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('shows error message and retry button on fetch failure', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))

    renderPositionDetail()

    await waitFor(() => {
      expect(screen.getByText('Error al cargar los datos de la posición')).toBeInTheDocument()
    })

    expect(screen.getByText('Reintentar')).toBeInTheDocument()
  })

  it('renders KanbanBoard with correct columns and candidates', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, headers: { get: () => 'application/json' } as unknown as Headers, json: async () => mockFlowResponse } as Response)
      .mockResolvedValueOnce({ ok: true, headers: { get: () => 'application/json' } as unknown as Headers, json: async () => mockCandidatesResponse } as Response)

    renderPositionDetail()

    await waitFor(() => {
      expect(screen.getByText('Initial Screening')).toBeInTheDocument()
      expect(screen.getByText('Technical Interview')).toBeInTheDocument()
      expect(screen.getByText('Alice')).toBeInTheDocument()
      expect(screen.getByText('Bob')).toBeInTheDocument()
    })
  })
})
