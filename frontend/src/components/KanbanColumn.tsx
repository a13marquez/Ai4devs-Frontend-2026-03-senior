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
      style={{
        flex: '1 1 0',
        minWidth: '250px',
        backgroundColor: isOver ? '#e9ecef' : '#f8f9fa',
        borderRadius: '8px',
        padding: '1rem',
        transition: 'background-color 0.2s',
      }}
    >
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h6 className="mb-0">{title}</h6>
        <Badge bg="secondary">{childCount}</Badge>
      </div>
      <div style={{ minHeight: '100px' }}>
        {children}
      </div>
    </div>
  )
}

export default KanbanColumn
