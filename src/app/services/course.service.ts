import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Course, Lesson, StudentProgress } from '../models/course.interface';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private coursesSubject = new BehaviorSubject<Course[]>([]);
  public courses$ = this.coursesSubject.asObservable();

  private progressSubject = new BehaviorSubject<StudentProgress[]>([]);
  public progress$ = this.progressSubject.asObservable();

  private readonly COURSES_KEY = 'courses';
  private readonly PROGRESS_KEY = 'studentProgress';

  constructor() {
    this.loadCourses();
    this.loadProgress();
  }

  // Charger les cours depuis localStorage
  private loadCourses(): void {
    const saved = localStorage.getItem(this.COURSES_KEY);
    if (saved) {
      const courses = JSON.parse(saved);
      // Normaliser les correctAnswer pour s'assurer qu'ils sont des numbers
      this.normalizeCourses(courses);
      this.coursesSubject.next(courses);
    } else {
      // Données d'exemple pour démarrer
      const defaultCourses: Course[] = [
        {
          id: 1,
          title: 'Initiation à Angular',
          level: 'Débutant',
          duration: '4h',
          description: 'Découverte du framework Angular et de ses composants.',
          category: 'programmation',
          lessons: [
            { id: 1, title: 'Introduction', completed: false, courseId: 1 },
            { id: 2, title: 'Composants et templates', completed: false, courseId: 1 },
            { id: 3, title: 'Services et dépendances', completed: false, courseId: 1 }
          ],
          quiz: {
            id: 1,
            courseId: 1,
            questions: [
              {
                id: 1,
                text: 'Qu\'est-ce qu\'Angular?',
                options: ['Un framework JavaScript', 'Une bibliothèque CSS', 'Un serveur web', 'Un langage de programmation'],
                correctAnswer: 0
              }
            ]
          }
        },
        {
          id: 2,
          title: 'Design UI/UX',
          level: 'Intermédiaire',
          duration: '6h',
          description: 'Apprenez les principes du design d\'interface utilisateur.',
          category: 'design',
          lessons: [
            { id: 4, title: 'Principes de base', completed: false, courseId: 2 },
            { id: 5, title: 'Couleurs et typographie', completed: false, courseId: 2 }
          ],
          quiz: {
            id: 2,
            courseId: 2,
            questions: [
              {
                id: 2,
                text: 'Qu\'est-ce que l\'UX?',
                options: ['User Experience', 'User Example', 'User Extension', 'User Export'],
                correctAnswer: 0
              }
            ]
          }
        }
      ];
      this.coursesSubject.next(defaultCourses);
      this.saveCourses();
    }
  }

  // Charger la progression depuis localStorage
  private loadProgress(): void {
    const saved = localStorage.getItem(this.PROGRESS_KEY);
    if (saved) {
      const progress = JSON.parse(saved);
      this.progressSubject.next(progress);
    } else {
      this.progressSubject.next([]);
    }
  }

  // Sauvegarder les cours dans localStorage
  private saveCourses(): void {
    localStorage.setItem(this.COURSES_KEY, JSON.stringify(this.coursesSubject.value));
  }

  // Sauvegarder la progression dans localStorage
  private saveProgress(): void {
    localStorage.setItem(this.PROGRESS_KEY, JSON.stringify(this.progressSubject.value));
  }

  // Récupérer tous les cours
  getAllCourses(): Observable<Course[]> {
    return this.courses$;
  }

  // Récupérer un cours par ID
  getCourseById(id: number): Course | undefined {
    return this.coursesSubject.value.find(c => c.id === id);
  }

  // Ajouter un cours
  addCourse(course: Omit<Course, 'id'>): void {
    const courses = this.coursesSubject.value;
    const newId = courses.length > 0 ? Math.max(...courses.map(c => c.id)) + 1 : 1;
    const newCourse: Course = {
      ...course,
      id: newId,
      lessons: course.lessons.map((l, index) => ({
        ...l,
        id: index + 1,
        courseId: newId
      }))
    };
    courses.push(newCourse);
    this.coursesSubject.next(courses);
    this.saveCourses();
  }

  // Modifier un cours
  updateCourse(id: number, course: Partial<Course>): void {
    const courses = this.coursesSubject.value;
    const index = courses.findIndex(c => c.id === id);
    if (index !== -1) {
      courses[index] = { ...courses[index], ...course };
      this.coursesSubject.next(courses);
      this.saveCourses();
    }
  }

  // Supprimer un cours
  deleteCourse(id: number): void {
    const courses = this.coursesSubject.value.filter(c => c.id !== id);
    this.coursesSubject.next(courses);
    this.saveCourses();
  }

  // Ajouter une leçon à un cours
  addLesson(courseId: number, lesson: Omit<Lesson, 'id' | 'courseId' | 'completed'>): void {
    const courses = this.coursesSubject.value;
    const course = courses.find(c => c.id === courseId);
    if (course) {
      const newId = course.lessons.length > 0 
        ? Math.max(...course.lessons.map(l => l.id)) + 1 
        : 1;
      course.lessons.push({
        ...lesson,
        id: newId,
        courseId,
        completed: false
      });
      this.coursesSubject.next(courses);
      this.saveCourses();
    }
  }

  // Supprimer une leçon
  deleteLesson(courseId: number, lessonId: number): void {
    const courses = this.coursesSubject.value;
    const course = courses.find(c => c.id === courseId);
    if (course) {
      course.lessons = course.lessons.filter(l => l.id !== lessonId);
      this.coursesSubject.next(courses);
      this.saveCourses();
    }
  }

  // Supprimer une question de quiz
  deleteQuizQuestion(courseId: number, questionId: number): void {
    const courses = this.coursesSubject.value;
    const course = courses.find(c => c.id === courseId);
    if (course && course.quiz && course.quiz.questions) {
      course.quiz.questions = course.quiz.questions.filter(q => q.id !== questionId);
      // Si plus de questions, supprimer le quiz entier
      if (course.quiz.questions.length === 0) {
        course.quiz = undefined;
      }
      this.coursesSubject.next(courses);
      this.saveCourses();
    }
  }

  // Supprimer tout le quiz d'un cours
  deleteQuiz(courseId: number): void {
    const courses = this.coursesSubject.value;
    const course = courses.find(c => c.id === courseId);
    if (course) {
      course.quiz = undefined;
      this.coursesSubject.next(courses);
      this.saveCourses();
    }
  }

  // Marquer une leçon comme terminée
  markLessonCompleted(courseId: number, lessonId: number): void {
    const courses = this.coursesSubject.value;
    const course = courses.find(c => c.id === courseId);
    if (course) {
      const lesson = course.lessons.find(l => l.id === lessonId);
      if (lesson) {
        lesson.completed = true;
        this.coursesSubject.next(courses);
        this.saveCourses();
        this.updateStudentProgress(courseId, lessonId);
      }
    }
  }

  // Mettre à jour la progression de l'étudiant
  private updateStudentProgress(courseId: number, lessonId: number): void {
    const progress = this.progressSubject.value;
    const studentId = 1; // Pour simplifier, on utilise un seul étudiant
    
    let studentProgress = progress.find(p => p.courseId === courseId && p.studentId === studentId);
    
    if (!studentProgress) {
      studentProgress = {
        studentId,
        courseId,
        lessonsCompleted: [],
        quizCompleted: false
      };
      progress.push(studentProgress);
    }
    
    if (!studentProgress.lessonsCompleted.includes(lessonId)) {
      studentProgress.lessonsCompleted.push(lessonId);
      this.progressSubject.next(progress);
      this.saveProgress();
    }
  }

  // Obtenir la progression d'un cours pour l'étudiant
  getStudentProgress(courseId: number): StudentProgress | undefined {
    const studentId = 1;
    return this.progressSubject.value.find(
      p => p.courseId === courseId && p.studentId === studentId
    );
  }

  // Calculer le pourcentage de progression
  getProgressPercentage(courseId: number): number {
    const course = this.getCourseById(courseId);
    if (!course || course.lessons.length === 0) return 0;
    
    const progress = this.getStudentProgress(courseId);
    if (!progress) return 0;
    
    return Math.round((progress.lessonsCompleted.length / course.lessons.length) * 100);
  }

  // Filtrer les cours
  filterCourses(level?: string, category?: string): Course[] {
    let courses = this.coursesSubject.value;
    
    if (level) {
      courses = courses.filter(c => c.level === level);
    }
    
    if (category) {
      courses = courses.filter(c => c.category === category);
    }
    
    return courses;
  }

  // Trier les cours par durée
  sortCoursesByDuration(courses: Course[], ascending: boolean = true): Course[] {
    return [...courses].sort((a, b) => {
      const durationA = this.parseDuration(a.duration);
      const durationB = this.parseDuration(b.duration);
      return ascending ? durationA - durationB : durationB - durationA;
    });
  }

  // Parser la durée (ex: "4h" -> 4)
  private parseDuration(duration: string): number {
    const match = duration.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  // Normaliser les cours pour s'assurer que correctAnswer est toujours un number
  private normalizeCourses(courses: Course[]): void {
    courses.forEach(course => {
      if (course.quiz && course.quiz.questions) {
        course.quiz.questions.forEach(question => {
          if (typeof question.correctAnswer !== 'number') {
            question.correctAnswer = Number(question.correctAnswer);
          }
        });
      }
    });
  }

  // Marquer le quiz comme complété
  markQuizCompleted(courseId: number): void {
    const progress = this.progressSubject.value;
    const studentId = 1;
    
    let studentProgress = progress.find(p => p.courseId === courseId && p.studentId === studentId);
    
    if (!studentProgress) {
      studentProgress = {
        studentId,
        courseId,
        lessonsCompleted: [],
        quizCompleted: true
      };
      progress.push(studentProgress);
    } else {
      studentProgress.quizCompleted = true;
    }
    
    this.progressSubject.next(progress);
    this.saveProgress();
  }
}

