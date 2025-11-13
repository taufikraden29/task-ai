// ==================== SUBTASK FUNCTIONS ====================
export const subtaskService = {
    // Create subtask
    async createSubtask(taskId, text, completed = false) {
        try {
            const response = await databases.createDocument(
                DB_ID,
                SUBTASKS_COLLECTION_ID,
                'unique()',
                {
                    taskId,
                    text,
                    completed,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
            );
            return response;
        } catch (error) {
            console.error('Create subtask error:', error);
            throw error;
        }
    },

    // Get subtasks for task
    async getSubtasks(taskId) {
        try {
            const response = await databases.listDocuments(
                DB_ID,
                SUBTASKS_COLLECTION_ID,
                [
                    Query.equal('taskId', taskId),
                    Query.orderAsc('createdAt'),
                ]
            );
            return response.documents;
        } catch (error) {
            console.error('Get subtasks error:', error);
            throw error;
        }
    },

    // Update subtask
    async updateSubtask(subtaskId, data) {
        try {
            const response = await databases.updateDocument(
                DB_ID,
                SUBTASKS_COLLECTION_ID,
                subtaskId,
                {
                    ...data,
                    updatedAt: new Date().toISOString(),
                }
            );
            return response;
        } catch (error) {
            console.error('Update subtask error:', error);
            throw error;
        }
    },

    // Delete subtask
    async deleteSubtask(subtaskId) {
        try {
            await databases.deleteDocument(DB_ID, SUBTASKS_COLLECTION_ID, subtaskId);
        } catch (error) {
            console.error('Delete subtask error:', error);
            throw error;
        }
    },

    // Toggle subtask completion
    async toggleSubtask(subtaskId, currentStatus) {
        return this.updateSubtask(subtaskId, { completed: !currentStatus });
    },
};
