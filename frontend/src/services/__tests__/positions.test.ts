import { getInterviewFlow, getPositionCandidates } from '../positions'
import { InterviewFlowResponse, PositionCandidate } from '../../types/api'
import { BASE_URL } from '../api'

const mockFetch = jest.spyOn(global, 'fetch')

beforeEach(() => {
  mockFetch.mockReset()
})

describe('getInterviewFlow', () => {
  const mockResponse: InterviewFlowResponse = {
    positionName: 'Senior Engineer',
    interviewFlow: {
      id: 1,
      description: 'Standard process',
      interviewSteps: [
        { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Technical', orderIndex: 1 },
      ],
    },
  }

  it('resolves with typed response on success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'application/json' } as unknown as Headers,
      json: async () => mockResponse,
    } as Response)

    const result = await getInterviewFlow(1)
    expect(result).toEqual(mockResponse)
    expect(mockFetch).toHaveBeenCalledWith(
      `${BASE_URL}/position/1/interviewflow`,
      expect.objectContaining({ headers: expect.any(Headers) })
    )
  })

  it('throws ApiError on 404', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    } as Response)

    await expect(getInterviewFlow(1)).rejects.toEqual({
      status: 404,
      message: 'HTTP 404: Not Found',
    })
  })

  it('throws ApiError on 500', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    } as Response)

    await expect(getInterviewFlow(1)).rejects.toEqual({
      status: 500,
      message: 'HTTP 500: Internal Server Error',
    })
  })
})

describe('getPositionCandidates', () => {
  const mockResponse: PositionCandidate[] = [
    { fullName: 'John Doe', currentInterviewStep: 'Technical', averageScore: 85, id: 1, applicationId: 10 },
  ]

  it('resolves with typed response on success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      headers: { get: () => 'application/json' } as unknown as Headers,
      json: async () => mockResponse,
    } as Response)

    const result = await getPositionCandidates(1)
    expect(result).toEqual(mockResponse)
  })

  it('throws ApiError on 404', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
    } as Response)

    await expect(getPositionCandidates(1)).rejects.toEqual({
      status: 404,
      message: 'HTTP 404: Not Found',
    })
  })
})
