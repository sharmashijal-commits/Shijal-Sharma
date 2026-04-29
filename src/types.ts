/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Category = 'study' | 'career' | 'money' | 'ideas' | 'other';

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  createdAt: number;
}

export interface AISolution {
  explanation: string;
  steps: string[];
  plan: { day: number; task: string }[];
}

export type SortOption = 'newest' | 'oldest' | 'upvotes' | 'comments';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  assignedTo?: string;
}

export interface Post {
  id: string;
  title: string;
  description: string;
  category: Category;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  upvotes: number;
  comments: Comment[];
  collaborators: string[]; // User IDs
  tasks?: Task[];
  createdAt: number;
  aiSolution?: AISolution;
  isProcessing?: boolean;
}

export interface GroupMessage {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: number;
}

export interface GroupResource {
  id: string;
  title: string;
  url: string;
  type: 'link' | 'file' | 'note';
  addedBy: string;
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  subject: string;
  members: string[]; // User IDs
  messages: GroupMessage[];
  resources: GroupResource[];
  createdAt: number;
}

export interface PathModule {
  id: string;
  title: string;
  type: 'post' | 'quiz' | 'reel';
  contentId: string;
  isCompleted?: boolean;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  subject: string;
  modules: PathModule[];
  rewardPoints: number;
  badge?: string;
  thumbnail: string;
}

export interface UserProfile {
  id: string;
  name: string;
  bio: string;
  skills: string[];
  interests: string[];
  avatar?: string;
  isProfessional: boolean;
  degree?: string;
  isStudent: boolean;
  points: number;
  level: number;
  isPremium: boolean;
  badges: string[];
  completedPathIds: string[];
}

export interface StudySession {
  id: string;
  userId: string;
  subject: string;
  duration: number; // minutes
  timestamp: number;
  notes?: string;
}

export interface StudyReport {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export interface Reel {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  videoUrl?: string; // Mock URL
  thumbnailUrl: string;
  category: 'skill' | 'earning' | 'explanation' | 'sensitive';
  likes: number;
  views: number;
  createdAt: number;
}

export interface Startup {
  id: string;
  name: string;
  tagline: string;
  description: string;
  founderId: string;
  founderName: string;
  upvotes: number;
  stage: 'idea' | 'mvp' | 'growing';
  createdAt: number;
}

export interface Quiz {
  id: string;
  title: string;
  category: 'gk' | 'psychology';
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
  }[];
}

export interface Competition {
  id: string;
  title: string;
  topic: string;
  prize: string;
  participants: string[];
  status: 'upcoming' | 'ongoing' | 'ended';
}
