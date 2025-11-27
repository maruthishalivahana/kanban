import React, { useState, useEffect } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import Column from './components/column';
import AddTaskModal from './components/AddTaskModal';
import EditTaskModal from './components/EditTaskModal';

// Default initial data
const initialColumns = [
  {
    id: 1,
    title: 'To Do',
    color: 'bg-blue-500',
    tasks: [
      {
        id: 1,
        title: 'Design new landing page',
        description: 'Create mockups for the new landing page design',
        priority: 'high',
        assignee: 'John'
      },
      {
        id: 2,
        title: 'Update documentation',
        description: 'Update API documentation for v2.0',
        priority: 'medium',
        assignee: 'Sarah'
      },
      {
        id: 3,
        title: 'Fix navigation bug',
        description: 'Mobile navigation not working properly',
        priority: 'high',
        assignee: 'Mike'
      }
    ]
  },
  {
    id: 2,
    title: 'In Progress',
    color: 'bg-yellow-500',
    tasks: [
      {
        id: 4,
        title: 'Implement user authentication',
        description: 'Add OAuth2 authentication flow',
        priority: 'high',
        assignee: 'Alex'
      },
      {
        id: 5,
        title: 'Optimize database queries',
        description: 'Improve query performance on user table',
        priority: 'medium',
        assignee: 'Emma'
      }
    ]
  },
  {
    id: 3,
    title: 'Done',
    color: 'bg-green-500',
    tasks: [
      {
        id: 7,
        title: 'Setup CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing',
        priority: 'high',
        assignee: 'Lisa'
      },
      {
        id: 8,
        title: 'Create project README',
        description: 'Write comprehensive project documentation',
        priority: 'low',
        assignee: 'Tom'
      }
    ]
  }
];

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Load columns from localStorage or use initial data
  const [columns, setColumns] = useState(() => {
    const savedColumns = localStorage.getItem('kanbanColumns');
    if (savedColumns) {
      try {
        return JSON.parse(savedColumns);
      } catch (e) {
        console.error('Error parsing saved columns:', e);
        return initialColumns;
      }
    }
    return initialColumns;
  });

  // Save columns to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('kanbanColumns', JSON.stringify(columns));
  }, [columns]);

  const handleAddTask = (newTask, columnId) => {
    setColumns(prevColumns => {
      const updatedColumns = prevColumns.map(column => {
        if (column.id === columnId) {
          return {
            ...column,
            tasks: [...column.tasks, newTask]
          };
        }
        return column;
      });
      return updatedColumns;
    });
  };

  const handleEditTask = (updatedTask, newColumnId) => {
    setColumns(prevColumns => {
      const newColumns = prevColumns.map(col => ({
        ...col,
        tasks: [...col.tasks]
      }));

      // Find current column containing the task
      let currentColumnId = null;
      for (const col of newColumns) {
        const taskIndex = col.tasks.findIndex(t => t.id === updatedTask.id);
        if (taskIndex !== -1) {
          currentColumnId = col.id;
          break;
        }
      }

      if (!currentColumnId) return prevColumns;

      const currentColumn = newColumns.find(col => col.id === currentColumnId);
      const taskIndex = currentColumn.tasks.findIndex(t => t.id === updatedTask.id);

      // If moving to a different column
      if (currentColumnId !== newColumnId) {
        const newColumn = newColumns.find(col => col.id === newColumnId);
        currentColumn.tasks.splice(taskIndex, 1);
        newColumn.tasks.push(updatedTask);
      } else {
        // Just update the task in place
        currentColumn.tasks[taskIndex] = updatedTask;
      }

      return newColumns;
    });
  };

  const handleDeleteTask = (taskId, columnId) => {
    setColumns(prevColumns => {
      return prevColumns.map(column => {
        if (column.id === columnId) {
          return {
            ...column,
            tasks: column.tasks.filter(task => task.id !== taskId)
          };
        }
        return column;
      });
    });
  };

  const handleOpenEditModal = (task, columnId) => {
    setSelectedTask({ ...task, columnId });
    setIsEditModalOpen(true);
  };

  const handleDragEnd = (result) => {
    const { source, destination } = result;

    // Dropped outside a valid droppable
    if (!destination) {
      return;
    }

    // No movement
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceColumnId = parseInt(source.droppableId);
    const destColumnId = parseInt(destination.droppableId);

    setColumns(prevColumns => {
      const newColumns = prevColumns.map(col => ({
        ...col,
        tasks: [...col.tasks]
      }));

      const sourceColumn = newColumns.find(col => col.id === sourceColumnId);
      const destColumn = newColumns.find(col => col.id === destColumnId);

      if (!sourceColumn || !destColumn) {
        return prevColumns;
      }

      // Moving within same column
      if (sourceColumnId === destColumnId) {
        const [movedTask] = sourceColumn.tasks.splice(source.index, 1);
        sourceColumn.tasks.splice(destination.index, 0, movedTask);
      } else {
        // Moving to different column
        const [movedTask] = sourceColumn.tasks.splice(source.index, 1);
        destColumn.tasks.splice(destination.index, 0, movedTask);
      }

      return newColumns;
    });
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-100 to-gray-200">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800"> Grantify Kanban Board</h1>
            <div className="flex gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                + New Task
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-6 overflow-x-auto pb-4">
            {columns.map((column) => (
              <Column
                key={column.id}
                column={column}
                onEditTask={handleOpenEditModal}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>
        </DragDropContext>
      </main>

      {/* Add Task Modal */}
      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddTask={handleAddTask}
      />

      {/* Edit Task Modal */}
      <EditTaskModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedTask(null);
        }}
        onEditTask={handleEditTask}
        task={selectedTask}
        columns={columns}
      />
    </div>
  );
}

export default App;
