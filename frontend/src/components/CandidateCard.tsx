import React from 'react'
import { useDraggable } from '@dnd-kit/core'
import { Card } from 'react-bootstrap'

interface CandidateCardProps {
  id: number
  fullName: string
  averageScore: number
  applicationId: number
  stepId: number
}

const CandidateCard: React.FC<CandidateCardProps> = ({ id, fullName, averageScore, applicationId, stepId }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `candidate-${id}`,
    data: { applicationId, stepId, candidateId: id },
  })

  const style: React.CSSProperties = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : {}

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <Card className="shadow-sm border p-2 mb-2" role="button" aria-label={`Candidato: ${fullName}`}>
        <Card.Body className="p-2">
          <Card.Title className="fs-6 mb-1">{fullName}</Card.Title>
          <Card.Text className="mb-0 text-muted small">
            {averageScore > 0 ? `Puntuación: ${averageScore}` : '--'}
          </Card.Text>
        </Card.Body>
      </Card>
    </div>
  )
}

export default CandidateCard
