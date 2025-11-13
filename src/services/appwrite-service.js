// appwrite-service.js
import { Client, Databases, Account } from 'appwrite';

// Initialize Appwrite
const client = new Client()
    .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
    .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

const account = new Account(client);
const databases = new Databases(client);

const DB_ID = import.meta.env.VITE_APPWRITE_DB_ID;
const TASKS_COLLECTION_ID = import.meta.env.VITE_APPWRITE_TASKS_COLLECTION_ID;
const SUBTASKS_COLLECTION_ID = import.meta.env.VITE_APPWRITE_SUBTASKS_COLLECTION_ID;