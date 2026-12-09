import type { DragEvent } from "react";
import type { Task, TaskUpdate } from "../types/Task";
import TaskItem from "./TaskItem";

type Props = {
  tasks: Task[];
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onUpdate: (id: string, updates: TaskUpdate) => Promise<void>;
};

function TaskList({ tasks, onDelete, onStatusChange, onUpdate }: Props) {
  // Autoriser le dépôt d'une carte
  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  // Déplacer la tâche dans une colonne
  const handleDrop = (
    event: DragEvent<HTMLDivElement>,
    newStatus: Task["status"],
  ) => {
    event.preventDefault();

    // Récupérer l'identifiant de la tâche
    const taskId = event.dataTransfer.getData("text/plain");

    if (!taskId) return;

    // Retrouver la tâche
    const task = tasks.find((item) => item._id === taskId);

    if (!task) return;

    // Ne rien faire si le statut est déjà le bon
    if (task.status === newStatus) return;

    // Mettre à jour le statut dans MongoDB
    onStatusChange(taskId, newStatus);
  };

  // Créer une colonne Kanban
  const renderColumn = (status: Task["status"], title: string) => {
    const filteredTasks = tasks.filter((task) => task.status === status);

    return (
      <div
        className="kanban-column"
        onDragOver={handleDragOver}
        onDrop={(event) => handleDrop(event, status)}
      >
        <h3>
          {title} ({filteredTasks.length})
        </h3>

        <ul className="kanban-cards">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task._id}
              task={task}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
              onUpdate={onUpdate}
            />
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="kanban-board">
      {renderColumn("todo", "À faire")}
      {renderColumn("doing", "En cours")}
      {renderColumn("done", "Terminée")}
    </div>
  );
}

export default TaskList;
