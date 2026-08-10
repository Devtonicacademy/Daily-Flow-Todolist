import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs 
} from "firebase/firestore";
import { Task } from "./types";

const firebaseConfig = {
  apiKey: "AIzaSyCn0GQDdjkqrACMAo29ZnVCZvwugZ4QuKM",
  authDomain: "todo-list-daily-flow-project.firebaseapp.com",
  projectId: "todo-list-daily-flow-project",
  storageBucket: "todo-list-daily-flow-project.firebasestorage.app",
  messagingSenderId: "37752709169",
  appId: "1:37752709169:web:5b979dbecf607c75243510",
  measurementId: "G-WBPB18ZR80"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const TASKS_COLLECTION = "tasks";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMessage = error instanceof Error ? error.message : String(error);
  console.error(`Firestore Error [${operationType}] on path '${path}':`, errMessage);
}

// Real-time listener for tasks collection
export function subscribeTasks(
  onData: (tasks: Task[]) => void,
  onError?: (error: Error) => void
) {
  const tasksRef = collection(db, TASKS_COLLECTION);
  
  return onSnapshot(
    tasksRef,
    (snapshot) => {
      const tasksList: Task[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: data.title || "",
          description: data.description || "",
          category: data.category || "School",
          completed: Boolean(data.completed),
          dueDate: data.dueDate || new Date().toISOString().split("T")[0],
          imageUrl: data.imageUrl || "",
          createdAt: data.createdAt || new Date().toISOString(),
          priority: data.priority || "Medium",
        };
      });

      onData(tasksList);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, TASKS_COLLECTION);
      if (onError) onError(error);
    }
  );
}

// Add a new task to Firestore
export async function createTaskInFirestore(task: Omit<Task, "id">): Promise<string> {
  try {
    const tasksRef = collection(db, TASKS_COLLECTION);
    const docRef = await addDoc(tasksRef, {
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      dueDate: task.dueDate,
      imageUrl: task.imageUrl,
      completed: task.completed,
      createdAt: task.createdAt || new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, TASKS_COLLECTION);
    throw error;
  }
}

// Update an existing task in Firestore
export async function updateTaskInFirestore(id: string, updates: Partial<Task>): Promise<void> {
  try {
    const taskDocRef = doc(db, TASKS_COLLECTION, id);
    const { id: _, ...fieldsToUpdate } = updates as any;
    await updateDoc(taskDocRef, fieldsToUpdate);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${TASKS_COLLECTION}/${id}`);
    throw error;
  }
}

// Delete a task from Firestore
export async function deleteTaskFromFirestore(id: string): Promise<void> {
  try {
    const taskDocRef = doc(db, TASKS_COLLECTION, id);
    await deleteDoc(taskDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${TASKS_COLLECTION}/${id}`);
    throw error;
  }
}

// Helper to seed sample tasks if database is brand new and empty
export async function seedInitialTasksIfEmpty(defaultTasks: Task[]): Promise<boolean> {
  try {
    const tasksRef = collection(db, TASKS_COLLECTION);
    const snapshot = await getDocs(tasksRef);
    if (snapshot.empty) {
      for (const t of defaultTasks) {
        const { id, ...data } = t;
        await addDoc(tasksRef, data);
      }
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, TASKS_COLLECTION);
  }
  return false;
}
