import React, { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useBoardStore } from '../../store/boardStore';
import { TaskStatus, TaskPriority, Task } from '../../types/task';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { TaskDetailDrawer } from './TaskDetailDrawer';
import { CreateTaskModal } from './CreateTaskModal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Plus, Undo2, Search, FilterX } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const COLUMNS: Array<{ id: TaskStatus; title: string; color: string }> = [
  { id: 'backlog', title: 'Backlog', color: 'bg-slate-400' },
  { id: 'in-progress', title: 'In Progress', color: 'bg-blue-500' },
  { id: 'review', title: 'Review', color: 'bg-amber-500' },
  { id: 'done', title: 'Done', color: 'bg-emerald-500' },
];

export const KanbanBoard: React.FC = () => {
  const {
    tasks,
    users,
    comments,
    filter,
    history,
    moveTask,
    reorderTasks,
    setFilter,
    resetFilter,
    undoLastAction,
  } = useBoardStore();

  const { info } = useToast();

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Filter tasks based on current filter state
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filter.priority !== 'all' && t.priority !== filter.priority) return false;
      if (filter.assigneeId !== 'all' && t.assigneeId !== Number(filter.assigneeId)) return false;
      if (filter.searchQuery.trim()) {
        const query = filter.searchQuery.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(query);
        const matchesDesc = t.description?.toLowerCase().includes(query) || false;
        if (!matchesTitle && !matchesDesc) return false;
      }
      return true;
    });
  }, [tasks, filter]);

  // Group tasks by column
  const tasksByColumn = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      backlog: [],
      'in-progress': [],
      review: [],
      done: [],
    };
    filteredTasks.forEach((t) => {
      if (map[t.status]) {
        map[t.status].push(t);
      }
    });
    // Sort each column by order property
    Object.keys(map).forEach((col) => {
      map[col as TaskStatus].sort((a, b) => a.order - b.order);
    });
    return map;
  }, [filteredTasks]);

  const userMap = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  // Drag handlers
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === Number(active.id));
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = Number(active.id);
    const overId = over.id;

    const activeTaskItem = tasks.find((t) => t.id === activeId);
    if (!activeTaskItem) return;

    // Check if over a column drop target
    if (typeof overId === 'string' && COLUMNS.some((c) => c.id === overId)) {
      const newStatus = overId as TaskStatus;
      if (activeTaskItem.status !== newStatus) {
        moveTask(activeId, newStatus);
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = Number(active.id);
    const overId = over.id;

    const activeTaskItem = tasks.find((t) => t.id === activeId);
    if (!activeTaskItem) return;

    // Dropped over another task
    if (typeof overId === 'number') {
      const overTaskItem = tasks.find((t) => t.id === overId);
      if (overTaskItem) {
        if (activeTaskItem.status !== overTaskItem.status) {
          moveTask(activeId, overTaskItem.status);
        } else {
          const colTasks = tasksByColumn[activeTaskItem.status];
          const oldIndex = colTasks.findIndex((t) => t.id === activeId);
          const newIndex = colTasks.findIndex((t) => t.id === overId);
          if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
            reorderTasks(activeTaskItem.status, oldIndex, newIndex);
          }
        }
      }
    }
  };

  const handleUndo = () => {
    if (history.length > 0) {
      const lastAction = history[0];
      undoLastAction();
      if (lastAction) {
        info(`Undid: ${lastAction.actionName}`);
      }
    }
  };

  const isFiltered = filter.priority !== 'all' || filter.assigneeId !== 'all' || filter.searchQuery !== '';

  return (
    <div className="space-y-6">
      {/* Board Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Sprint Board — Sprint 3
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Drag and drop tasks across columns to update status and priority.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {history.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleUndo}
              leftIcon={<Undo2 className="w-4 h-4" />}
              title="Undo last drag operation"
            >
              Undo ({history.length})
            </Button>
          )}

          <Button
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Task
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-100/50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
          <div className="w-full sm:w-64">
            <Input
              placeholder="Filter tasks by title..."
              value={filter.searchQuery}
              onChange={(e) => setFilter({ searchQuery: e.target.value })}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="w-full sm:w-44">
            <Select
              value={filter.priority}
              onChange={(e) => setFilter({ priority: e.target.value as TaskPriority | 'all' })}
              options={[
                { value: 'all', label: 'All Priorities' },
                { value: 'high', label: 'High Priority' },
                { value: 'medium', label: 'Medium Priority' },
                { value: 'low', label: 'Low Priority' },
              ]}
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              value={filter.assigneeId}
              onChange={(e) =>
                setFilter({
                  assigneeId: e.target.value === 'all' ? 'all' : Number(e.target.value),
                })
              }
              options={[
                { value: 'all', label: 'All Assignees' },
                ...users.map((u) => ({ value: u.id, label: u.name })),
              ]}
            />
          </div>

          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilter}
              leftIcon={<FilterX className="w-4 h-4" />}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Kanban Drag and Drop Context */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              id={col.id}
              title={col.title}
              color={col.color}
              tasks={tasksByColumn[col.id]}
              users={users}
              comments={comments}
              onTaskClick={(id) => setSelectedTaskId(id)}
            />
          ))}
        </div>

        {/* Dragging Overlay Preview */}
        <DragOverlay>
          {activeTask ? (
            <TaskCard
              task={activeTask}
              assignee={userMap.get(activeTask.assigneeId)}
              commentCount={comments.filter((c) => c.taskId === activeTask.id).length}
              onClick={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Side Drawer for Task Details */}
      <TaskDetailDrawer
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />

      {/* Create Task Modal */}
      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        users={users}
      />
    </div>
  );
};
