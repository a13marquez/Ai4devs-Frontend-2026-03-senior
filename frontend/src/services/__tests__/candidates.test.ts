import { updateCandidateStage } from '../candidates'

const mockFetch = jest.spyOn(global, 'fetch')

beforeEach(() => {
  mockFetch.mockReset()
})

describe('updateCandidateStage', () => {
  const mockResponse = {
    message: 'Stage updated',
    data: {
      id: 1,
      positionId: 1,
      candidateId: 1,
      applicationDate: '2024-01-01',
      currentInterviewStep: 2,
      notes: null,
      interviews: [],
    },
  }

  it('sends correct body and resolves on success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'application/json' } as unknown as Headers,
      json: async () => mockResponse,
    } as Response)

    const result = await updateCandidateStage(1, { applicationId: 10, currentInterviewStep: 2 })
    expect(result).toEqual(mockResponse)

    const callArgs = mockFetch.mock.calls[0]
    expect(callArgs[0]).toBe('http://localhost:3010/candidates/1/stage')
    expect(callArgs[1]).toEqual(
      expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: 10, currentInterviewStep: 2 }),
      })
    )
  })

  it('throws ApiError on non-2xx', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
    } as Response)

    await expect(updateCandidateStage(1, { applicationId: 10, currentInterviewStep: 2 })).rejects.toEqual({
      status: 400,
      message: 'HTTP 400: Bad Request',
    })
  })

  it('merges custom headers without losing Content-Type', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'application/json' } as unknown as Headers,
      json: async () => mockResponse,
    } as Response)

    await updateCandidateStage(1, { applicationId: 10, currentInterviewStep: 2 })

    const callArgs = mockFetch.mock.calls[0]
    const headers = (callArgs[1] as Record<string, unknown>).headers as Record<string, string>
    expect(headers['Content-Type']).toBe('application/json')
  })

  it('resolves with undefined on empty non-JSON response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => null } as unknown as Headers,
      json: async () => { throw new SyntaxError('Unexpected end of JSON input') },
    } as Response)

    const result = await updateCandidateStage(1, { applicationId: 10, currentInterviewStep: 2 })
    expect(result).toBeUndefined()
  })
})
