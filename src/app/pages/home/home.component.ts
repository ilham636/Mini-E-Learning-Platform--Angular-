import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course.service';
import { Course } from '../../models/course.interface';
import { CourseCardComponent } from '../../components/course-card/course-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, CourseCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  courses: Course[] = [];
  filteredCourses: Course[] = [];
  
  selectedLevel: string = '';
  selectedCategory: string = '';
  sortOrder: 'asc' | 'desc' = 'asc';
  
  levels: string[] = ['Débutant', 'Intermédiaire', 'Avancé'];
  categories: string[] = ['programmation', 'design', 'langues'];

  constructor(private courseService: CourseService) {}

  ngOnInit(): void {
    this.courseService.getAllCourses().subscribe(courses => {
      this.courses = courses;
      this.applyFilters();
    });
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.courses];
    
    if (this.selectedLevel) {
      filtered = filtered.filter(c => c.level === this.selectedLevel);
    }
    
    if (this.selectedCategory) {
      filtered = filtered.filter(c => c.category === this.selectedCategory);
    }
    
    filtered = this.courseService.sortCoursesByDuration(filtered, this.sortOrder === 'asc');
    
    this.filteredCourses = filtered;
  }

  resetFilters(): void {
    this.selectedLevel = '';
    this.selectedCategory = '';
    this.sortOrder = 'asc';
    this.applyFilters();
  }
}
