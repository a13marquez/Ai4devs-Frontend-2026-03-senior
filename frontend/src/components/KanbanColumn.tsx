import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { Badge } from 'react-bootstrap'

interface KanbanColumnProps {
  id: number
  title: string
  children: React.ReactNode
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ id, title, children }) => {
  const { setNodeRef, isOver } = useDroppable({ id: `column-${id}` })

  const childCount = React.Children.count(children)

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column ${isOver ? 'kanban-column--over' : ''}`}
    >
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h6 className="mb-0">{title}</h6>
        <Badge bg="secondary">{childCount}</Badge>
      </div>
      <div className="kanban-column-content">
        {children}
      </div>
    </div>
  )
}

export default KanbanColumn
