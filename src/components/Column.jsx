import React from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import Task from './Task';

const Column = ({ column, onEditTask, onDeleteTask }) => {
    return (
        <div className="bg-gray-50 rounded-lg p-4 min-w-[300px] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${column.color}`}></span>
                    {column.title}
                </h2>
                <span className="bg-gray-200 text-gray-700 text-sm px-2 py-1 rounded-full">
                    {column.tasks.length}
                </span>
            </div>

            <Droppable droppableId={column.id.toString()}>
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex flex-col gap-3 flex-1 overflow-y-auto min-h-[200px] ${snapshot.isDraggingOver ? 'bg-blue-50' : ''
                            }`}
                    >
                        {column.tasks.map((task, index) => (
                            <Draggable
                                key={task.id.toString()}
                                draggableId={task.id.toString()}
                                index={index}
                            >
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className={snapshot.isDragging ? 'opacity-50' : ''}
                                    >
                                        <Task
                                            task={task}
                                            onEdit={(task) => onEditTask(task, column.id)}
                                            onDelete={(taskId) => onDeleteTask(taskId, column.id)}
                                        />
                                    </div>
                                )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </div>
    );
};

export default Column;
