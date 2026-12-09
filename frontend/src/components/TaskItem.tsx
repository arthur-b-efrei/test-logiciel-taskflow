import { useState } from "react";
import type { Task, TaskUpdate } from "../types/Task";

type Props = {
  task: Task;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onUpdate: (id: string, updates: TaskUpdate) => Promise<void>;
};

function TaskItem({ task, onDelete, onStatusChange, onUpdate }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [title, setTitle] = useState(task.title);

  const [description, setDescription] = useState(task.description || "");

  const [dueDate, setDueDate] = useState(
    task.dueDate ? task.dueDate.slice(0, 10) : "",
  );

  // Afficher les dates au format français
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // Enregistrer les modifications
  const handleSave = async () => {
    if (saving) return;
    if (!title.trim()) {
      setSaveError("Le titre est obligatoire");
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      await onUpdate(task._id, {
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || null,
      });
      setIsEditing(false);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Impossible de modifier la tâche",
      );
    } finally {
      setSaving(false);
    }
  };

  // Annuler les modifications
  const handleCancel = () => {
    setTitle(task.title);
    setDescription(task.description || "");
    setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
    setSaveError("");
    setIsEditing(false);
  };

  // Début du déplacement avec la souris
  const handleDragStart = (event: React.DragEvent<HTMLLIElement>) => {
    event.dataTransfer.setData("text/plain", task._id);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <li
      className={`task-${task.status}`}
      draggable={!isEditing}
      onDragStart={handleDragStart}
    >
      {isEditing ? (
        <>
          {/* Modifier le titre */}
          <input
            type="text"
            aria-label="Modifier le titre"
            disabled={saving}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
          />

          {/* Modifier la description */}
          <textarea
            aria-label="Modifier la description"
            disabled={saving}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description de la tâche"
            rows={4}
          />

          {/* Modifier la date limite */}
          <input
            type="date"
            aria-label="Modifier la date limite"
            disabled={saving}
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />

          {saveError && <p role="alert">{saveError}</p>}

          <button type="button" onClick={handleSave} disabled={saving}>
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>

          <button type="button" onClick={handleCancel} disabled={saving}>
            Annuler
          </button>
        </>
      ) : (
        <>
          {/* Titre */}
          <span className="task-title">{task.title}</span>

          {/* Description */}
          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          {/* Date limite */}
          {task.dueDate && (
            <p className="task-date">
              📅 Date limite : {formatDate(task.dueDate)}
            </p>
          )}

          {/* Date de création */}
          {task.createdAt && (
            <p className="task-created">
              Créée le {formatDate(task.createdAt)}
            </p>
          )}

          <button type="button" onClick={() => {
            setTitle(task.title);
            setDescription(task.description || "");
            setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
            setSaveError("");
            setIsEditing(true);
          }}>
            Modifier
          </button>
        </>
      )}

      {/* Statut de la tâche */}
      <select
        disabled={saving}
        value={task.status}
        onChange={(event) =>
          onStatusChange(task._id, event.target.value as Task["status"])
        }
      >
        <option value="todo">À faire</option>
        <option value="doing">En cours</option>
        <option value="done">Terminée</option>
      </select>

      {/* Supprimer la tâche */}
      <button type="button" onClick={() => onDelete(task._id)} disabled={saving}>
        Supprimer
      </button>
    </li>
  );
}

export default TaskItem;
