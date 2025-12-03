import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course.service';
import { Course, Lesson } from '../../models/course.interface';
import { ProgressBarComponent } from '../../components/progress-bar/progress-bar.component';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ProgressBarComponent],
  templateUrl: './course-detail.component.html',
  styleUrl: './course-detail.component.scss'
})
export class CourseDetailComponent implements OnInit {
  course: Course | undefined;
  progress: number = 0;
  quizAnswers: { [questionId: number]: number } = {};
  showQuiz: boolean = false;
  quizSubmitted: boolean = false;
  quizScore: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const courseId = +id;
      // S'abonner aux changements du service
      this.courseService.getAllCourses().subscribe(courses => {
        this.course = this.courseService.getCourseById(courseId);
        if (this.course) {
          this.progress = this.courseService.getProgressPercentage(courseId);
        } else {
          this.router.navigate(['/']);
        }
      });
    }
  }

  markLessonCompleted(lessonId: number): void {
    if (this.course) {
      this.courseService.markLessonCompleted(this.course.id, lessonId);
      this.progress = this.courseService.getProgressPercentage(this.course.id);
    }
  }

  showQuizSection(): void {
    this.showQuiz = true;
    // Réinitialiser les réponses
    this.quizAnswers = {};
    this.quizSubmitted = false;
    this.quizScore = 0;
  }

  submitQuiz(): void {
    if (!this.course?.quiz) return;
    
    let correct = 0;
    const totalQuestions = this.course.quiz.questions.length;
    
    this.course.quiz.questions.forEach(question => {
      // Récupérer la réponse de l'utilisateur
      const userAnswer = this.quizAnswers[question.id];
      
      // Convertir en number si nécessaire (ngModel peut stocker comme string)
      const userAnswerNum = userAnswer !== null && userAnswer !== undefined 
        ? Number(userAnswer) 
        : -1;
      
      // S'assurer que correctAnswer est un number
      const correctAnswerNum = Number(question.correctAnswer);
      
      // Comparer (strict equality pour les numbers)
      if (!isNaN(userAnswerNum) && !isNaN(correctAnswerNum) && userAnswerNum === correctAnswerNum) {
        correct++;
      }
    });
    
    this.quizScore = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
    this.quizSubmitted = true;
    
    if (this.quizScore >= 50) {
      this.courseService.markQuizCompleted(this.course.id);
    }
  }

  areAllLessonsCompleted(): boolean {
    if (!this.course || !this.course.lessons || this.course.lessons.length === 0) {
      return false;
    }
    return this.course.lessons.every(lesson => lesson.completed);
  }

  getCompletedLessonsCount(): number {
    if (!this.course || !this.course.lessons) {
      return 0;
    }
    return this.course.lessons.filter(lesson => lesson.completed).length;
  }

  getOptionLetter(index: number): string {
    return String.fromCharCode(65 + index);
  }
}
