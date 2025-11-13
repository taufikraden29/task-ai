




// ==================== DATABASE SCHEMA (SQL-like) ====================
/*
TASKS Table:
- $id (Primary Key)
- userId (String, Indexed)
- title (String)
- completed (Boolean, Default: false)
- createdAt (DateTime)
- updatedAt (DateTime)

Permissions:
- Read: user can access their own tasks
- Write: user can create/update/delete their own tasks

SUBTASKS Table:
- $id (Primary Key)
- taskId (String, Indexed, Foreign Key to TASKS)
- text (String)
- completed (Boolean, Default: false)
- createdAt (DateTime)
- updatedAt (DateTime)

Permissions:
- Read: user can access subtasks of their tasks
- Write: user can create/update/delete subtasks of their tasks
*/

// ==================== .env.local EXAMPLE ====================
/*
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DB_ID=your_database_id
VITE_APPWRITE_TASKS_COLLECTION_ID=your_tasks_collection_id
VITE_APPWRITE_SUBTASKS_COLLECTION_ID=your_subtasks_collection_id
*/

// ==================== USAGE EXAMPLE ====================
/*
// In your React component:
import { taskService, subtaskService, authService } from './appwrite-service';

// Create task
const newTask = await taskService.createTask(userId, 'Learn React');

// Get tasks
const userTasks = await taskService.getTasks(userId);

// Update task
await taskService.updateTask(taskId, { title: 'Learn React Hooks' });

// Add subtask
const subtask = await subtaskService.createSubtask(taskId, 'Read documentation');

// Toggle subtask
await subtaskService.toggleSubtask(subtaskId, false);

// Delete task
await taskService.deleteTask(taskId);