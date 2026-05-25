import React, { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Spinner, Alert, Button } from 'react-bootstrap'
import KanbanBoard from '../components/KanbanBoard'
import { BASE_URL } from '../services/api'

interface InterviewFlowResponse {
  positionName: string
  interviewFlow: {
    id: number
    description: string | null
    interviewSteps: Array<{
      id: number
      interviewFlowId: number
      interviewTypeId: number
      name: string
      orderIndex: number
    }>
  }
}

interface PositionCandidate {
  fullName: string
  currentInterviewStep: string
  averageScore: number
  id: number
  applicationId: number
}

const PositionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const positionId = parseInt(id ?? '', 10)

  const [flowData, setFlowData] = useState<InterviewFlowResponse | null>(null)
  const [candidates, setCandidates] = useState<PositionCandidate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    if (isNaN(positionId)) {
      setError('ID de posición inválido')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [flowRes, candidatesRes] = await Promise.all([
        fetch(`${BASE_URL}/position/${positionId}/interviewflow`),
        fetch(`${BASE_URL}/position/${positionId}/candidates`),
      ])

      if (!flowRes.ok) {
        throw new Error(`HTTP ${flowRes.status}: ${flowRes.statusText}`)
      }
      if (!candidatesRes.ok) {
        throw new Error(`HTTP ${candidatesRes.status}: ${candidatesRes.statusText}`)
      }

      const flow: InterviewFlowResponse = await flowRes.json()
      const candidatesData: PositionCandidate[] = await candidatesRes.json()
      setFlowData(flow)
      setCandidates(candidatesData)
    } catch {
      setError('Error al cargar los datos de la posición')
    } finally {
      setLoading(false)
    }
  }, [positionId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="danger" className="mt-4">
        <Alert.Heading>Error</Alert.Heading>
        <p>{error}</p>
        <Button variant="outline-danger" onClick={fetchData}>Reintentar</Button>
      </Alert>
    )
  }

  if (!flowData) {
    return (
      <Alert variant="info" className="mt-4">
        No se encontraron datos para esta posición.
      </Alert>
    )
  }

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-4">
        <Link to="/positions" className="text-decoration-none">&larr; Volver</Link>
        <h2 className="mb-0">{flowData.positionName}</h2>
      </div>
      <KanbanBoard
        steps={flowData.interviewFlow.interviewSteps}
        candidates={candidates}
        onStageUpdate={fetchData}
      />
    </div>
  )
}

export default PositionDetail
