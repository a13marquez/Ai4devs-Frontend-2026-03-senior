import React, { useState } from 'react'
import { DndContext, DragEndEvent } from '@dnd-kit/core'
import { Alert } from 'react-bootstrap'
import KanbanColumn from './KanbanColumn'
import CandidateCard from './CandidateCard'
import { InterviewStep, PositionCandidate } from '../types/api'
import { updateCandidateStage } from '../services/candidates'

interface KanbanBoardProps {
  steps: InterviewStep[]
  candidates: PositionCandidate[]
  onStageUpdate: () => void
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ steps, candidates, onStageUpdate }) => {
  const [error, setError] = useState<string | null>(null)
  const getCandidatesForStep = (stepName: string) =>
    candidates.filter(c => c.currentInterviewStep === stepName)

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) return

    const activeData = active.data.current as { applicationId: number; stepId: number; candidateId: number } | undefined
    if (!activeData) return

    const overId = over.id as string
    if (!overId.startsWith('column-')) return

    const targetStepId = parseInt(overId.replace('column-', ''), 10)
    if (isNaN(targetStepId) || targetStepId === activeData.stepId) return

    try {
      await updateCandidateStage(activeData.candidateId, {
        applicationId: activeData.applicationId,
        currentInterviewStep: targetStepId,
      })
      setError(null)
      onStageUpdate()
    } catch {
      setError('Error al actualizar la etapa del candidato')
    }
  }

  return (
    <>
      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      <DndContext onDragEnd={handleDragEnd}>
        <div
          className="kanban-board"
          style={{
            containerType: 'inline-size',
            display: 'flex',
            gap: '1rem',
            overflowX: 'auto',
          }}
        >
          {steps
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map(step => (
              <KanbanColumn key={step.id} id={step.id} title={step.name}>
                {getCandidatesForStep(step.name).map(candidate => (
                  <CandidateCard
                    key={candidate.id}
                    id={candidate.id}
                    fullName={candidate.fullName}
                    averageScore={candidate.averageScore}
                    applicationId={candidate.applicationId}
                    stepId={step.id}
                  />
                ))}
              </KanbanColumn>
            ))}
        </div>
      </DndContext>
      <style>{`
        @container (max-width: 767px) {
          .kanban-board {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  )
}

export default KanbanBoard
