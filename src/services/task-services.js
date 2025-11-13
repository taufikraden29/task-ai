// ==================== TASK FUNCTIONS ====================
export const taskService = {
    // Create task
    async createTask(userId, title, completed = false) {
        try {
            const response = await databases.createDocument(
                DB_ID,
                TASKS_COLLECTION_ID,
                'unique()',
                {
                    userId,
                    title,
                    completed,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
            );
            return response;
        } catch (error) {
            console.error('Create task error:', error);
            throw error;
        }
    },

    // Get all tasks for user
    async getTasks(userId) {
        try {
            const response = await databases.listDocuments(
                DB_ID,
                TASKS_COLLECTION_ID,
                [
                    Query.equal('userId', userId),
                    Query.orderDesc('createdAt'),
                ]
            );
            return response.documents;
        } catch (error) {
            console.error('Get tasks error:', error);
            throw error;
        }
    },

    // Update task
    async updateTask(taskId, data) {
        try {
            const response = await databases.updateDocument(
                DB_ID,
                TASKS_COLLECTION_ID,
                taskId,
                {
                    ...data,
                    updatedAt: new Date().toISOString(),
                }
            );
            return response;
        } catch (error) {
            console.error('Update task error:', error);
            throw error;
        }
    },

    // Delete task
    async deleteTask(taskId) {
        try {
            await databases.deleteDocument(DB_ID, TASKS_COLLECTION_ID, taskId);
        } catch (error) {
            console.error('Delete task error:', error);
            throw error;
        }
    },

    // Toggle task completion
    async toggleTask(taskId, currentStatus) {
        return this.updateTask(taskId, { completed: !currentStatus });
    },
};