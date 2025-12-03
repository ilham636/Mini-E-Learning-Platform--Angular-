import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CourseService } from '../../services/course.service';
import { Course, Lesson, Question } from '../../models/course.interface';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {
  courses: Course[] = [];
  courseForm: FormGroup;
  lessonForm: FormGroup;
  quizForm: FormGroup;
  
  editingCourse: Course | null = null;
  selectedCourse: Course | null = null;
  showCourseForm: boolean = false;
  showLessonForm: boolean = false;
  showQuizForm: boolean = false;

  // Modals
  showCourseModal: boolean = false;
  showDeleteCourseModal: boolean = false;
  showDeleteLessonModal: boolean = false;
  showDeleteQuizQuestionModal: boolean = false;
  showDeleteQuizModal: boolean = false;
  
  // Données temporaires pour les suppressions
  courseToDelete: number | null = null;
  lessonToDelete: number | null = null;
  quizQuestionToDelete: number | null = null;

  levels: string[] = ['Débutant', 'Intermédiaire', 'Avancé'];
  categories: string[] = ['programmation', 'design', 'langues'];

  constructor(
    private courseService: CourseService,
    private fb: FormBuilder
  ) {
    this.courseForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      level: ['Débutant', Validators.required],
      duration: ['', Validators.required],
      category: ['']
    });

    this.lessonForm = this.fb.group({
      title: ['', Validators.required]
    });

    this.quizForm = this.fb.group({
      questionText: ['', Validators.required],
      option1: ['', Validators.required],
      option2: ['', Validators.required],
      option3: ['', Validators.required],
      option4: ['', Validators.required],
      correctAnswer: [0, Validators.required]
    });
  }

  ngOnInit(): void {
    this.courseService.getAllCourses().subscribe(courses => {
      this.courses = courses;
      // Si un cours était sélectionné, le mettre à jour
      if (this.selectedCourse) {
        this.selectedCourse = this.courseService.getCourseById(this.selectedCourse.id) || null;
      }
    });
  }

  // Empêcher le scroll du body quand un modal est ouvert
  private toggleBodyScroll(disable: boolean): void {
    if (disable) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  toggleCourseForm(): void {
    this.editingCourse = null;
    this.courseForm.reset();
    this.showCourseModal = true;
    this.toggleBodyScroll(true);
  }

  editCourse(course: Course): void {
    this.editingCourse = course;
    this.courseForm.patchValue({
      title: course.title,
      description: course.description,
      level: course.level,
      duration: course.duration,
      category: course.category || ''
    });
    this.showCourseModal = true;
    this.toggleBodyScroll(true);
  }

  saveCourse(): void {
    if (this.courseForm.valid) {
      const formValue = this.courseForm.value;
      
      if (this.editingCourse) {
        this.courseService.updateCourse(this.editingCourse.id, formValue);
        // Mettre à jour le cours sélectionné si c'est celui qu'on modifie
        if (this.selectedCourse?.id === this.editingCourse.id) {
          this.selectedCourse = this.courseService.getCourseById(this.editingCourse.id) || null;
        }
      } else {
        this.courseService.addCourse({
          ...formValue,
          lessons: [],
          quiz: undefined
        });
      }
      
      this.closeCourseModal();
    }
  }

  closeCourseModal(): void {
    this.showCourseModal = false;
    this.editingCourse = null;
    this.courseForm.reset();
    this.toggleBodyScroll(false);
  }

  deleteCourse(id: number): void {
    this.courseToDelete = id;
    this.showDeleteCourseModal = true;
    this.toggleBodyScroll(true);
  }

  confirmDeleteCourse(): void {
    if (this.courseToDelete !== null) {
      this.courseService.deleteCourse(this.courseToDelete);
      this.closeDeleteCourseModal();
    }
  }

  closeDeleteCourseModal(): void {
    this.showDeleteCourseModal = false;
    this.courseToDelete = null;
    this.toggleBodyScroll(false);
  }

  selectCourse(course: Course): void {
    this.selectedCourse = course;
    this.showLessonForm = false;
    this.showQuizForm = false;
  }

  toggleLessonForm(): void {
    this.showLessonForm = !this.showLessonForm;
    if (!this.showLessonForm) {
      this.lessonForm.reset();
    }
  }

  addLesson(): void {
    if (this.lessonForm.valid && this.selectedCourse) {
      this.courseService.addLesson(this.selectedCourse.id, {
        title: this.lessonForm.value.title
      });
      // Mettre à jour le cours sélectionné
      this.selectedCourse = this.courseService.getCourseById(this.selectedCourse.id) || null;
      this.lessonForm.reset();
      this.showLessonForm = false;
    }
  }

  deleteLesson(lessonId: number): void {
    if (this.selectedCourse) {
      this.lessonToDelete = lessonId;
      this.showDeleteLessonModal = true;
      this.toggleBodyScroll(true);
    }
  }

  confirmDeleteLesson(): void {
    if (this.selectedCourse && this.lessonToDelete !== null) {
      this.courseService.deleteLesson(this.selectedCourse.id, this.lessonToDelete);
      // Mettre à jour le cours sélectionné
      this.selectedCourse = this.courseService.getCourseById(this.selectedCourse.id) || null;
      this.closeDeleteLessonModal();
    }
  }

  closeDeleteLessonModal(): void {
    this.showDeleteLessonModal = false;
    this.lessonToDelete = null;
    this.toggleBodyScroll(false);
  }

  toggleQuizForm(): void {
    this.showQuizForm = !this.showQuizForm;
    if (!this.showQuizForm) {
      this.quizForm.reset();
    }
  }

  addQuiz(): void {
    if (this.quizForm.valid && this.selectedCourse) {
      const formValue = this.quizForm.value;
      const question: Question = {
        id: Date.now(),
        text: formValue.questionText,
        options: [formValue.option1, formValue.option2, formValue.option3, formValue.option4],
        correctAnswer: Number(formValue.correctAnswer) // S'assurer que c'est un number
      };

      const existingQuiz = this.selectedCourse.quiz;
      if (existingQuiz) {
        existingQuiz.questions.push(question);
        this.courseService.updateCourse(this.selectedCourse.id, { quiz: existingQuiz });
      } else {
        const newQuiz = {
          id: Date.now(),
          courseId: this.selectedCourse.id,
          questions: [question]
        };
        this.courseService.updateCourse(this.selectedCourse.id, { quiz: newQuiz });
      }

      // Mettre à jour le cours sélectionné
      this.selectedCourse = this.courseService.getCourseById(this.selectedCourse.id) || null;
      this.quizForm.reset();
      this.showQuizForm = false;
    }
  }

  deleteQuizQuestion(questionId: number): void {
    if (this.selectedCourse) {
      this.quizQuestionToDelete = questionId;
      this.showDeleteQuizQuestionModal = true;
      this.toggleBodyScroll(true);
    }
  }

  confirmDeleteQuizQuestion(): void {
    if (this.selectedCourse && this.quizQuestionToDelete !== null) {
      this.courseService.deleteQuizQuestion(this.selectedCourse.id, this.quizQuestionToDelete);
      // Mettre à jour le cours sélectionné
      this.selectedCourse = this.courseService.getCourseById(this.selectedCourse.id) || null;
      this.closeDeleteQuizQuestionModal();
    }
  }

  closeDeleteQuizQuestionModal(): void {
    this.showDeleteQuizQuestionModal = false;
    this.quizQuestionToDelete = null;
    this.toggleBodyScroll(false);
  }

  deleteQuiz(): void {
    if (this.selectedCourse) {
      this.showDeleteQuizModal = true;
      this.toggleBodyScroll(true);
    }
  }

  confirmDeleteQuiz(): void {
    if (this.selectedCourse) {
      this.courseService.deleteQuiz(this.selectedCourse.id);
      // Mettre à jour le cours sélectionné
      this.selectedCourse = this.courseService.getCourseById(this.selectedCourse.id) || null;
      this.closeDeleteQuizModal();
    }
  }

  closeDeleteQuizModal(): void {
    this.showDeleteQuizModal = false;
    this.toggleBodyScroll(false);
  }
}
