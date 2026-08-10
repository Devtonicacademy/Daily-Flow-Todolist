export type CategoryType = "School" | "Work" | "Home";

export type PriorityType = "Low" | "Medium" | "High";

export interface Task {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  completed: boolean;
  dueDate: string;
  imageUrl: string;
  createdAt: string;
  priority: PriorityType;
}

export interface PresetImage {
  id: string;
  url: string;
  label: string;
  category: CategoryType;
}
