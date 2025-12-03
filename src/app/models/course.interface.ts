export interface Lesson {
  id: number;
  title: string;
  completed: boolean;
  courseId: number;
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number; // index de la bonne réponse
}

export interface Quiz {
  id: number;
  courseId: number;
  questions: Question[];
}

export interface Course {
  id: number;
  title: string;
  level: 'Débutant' | 'Intermédiaire' | 'Avancé';
  duration: string; // ex: "4h"
  description: string;
  category?: string; // ex: "programmation", "design", "langues"
  lessons: Lesson[];
  quiz?: Quiz;
}

export interface StudentProgress {
  studentId: number;
  courseId: number;
  lessonsCompleted: number[]; // IDs des leçons terminées
  quizCompleted: boolean;
}

