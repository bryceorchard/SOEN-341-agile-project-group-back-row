import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { API_BASE } from './auth.service';
import { parseServerTime } from './notification.service';

interface Resume {
  id: number;
  originalFilename: string;
}

export interface JobMatch {
  jobId: number;
  score: number;
  reason: string;
  title: string;
  location: string | null;
  category: string | null;
}

export interface JobMatchesResult {
  resumeId: number;
  createdAt: string;
  model: string;
  promptVersion: string;
  matches: JobMatch[];
}

@Component({
  selector: 'job-matches',
  templateUrl: './job-matches.component.html',
  styleUrl: './job-matches.component.css',
  imports: [CommonModule, RouterLink],
})
export class JobMatches implements OnInit {
  private http_client = inject(HttpClient);

  resumes = signal<Resume[]>([]);
  resumes_loaded = signal(false);
  selected_resume_id = signal<number | null>(null);

  // What is loading: saved matches (GET, quick) or a new AI request (POST, several seconds).
  loading = signal<'load' | 'generate' | null>(null);
  error = signal('');
  // 'load': GET failed, so we don't know whether saved matches exist; retry the GET.
  // 'generate': POST failed; any earlier matches stay on screen (nothing was saved).
  error_kind = signal<'load' | 'generate' | null>(null);
  current_matches = signal<JobMatchesResult | null>(null);

  ngOnInit() {
    this.http_client.get<{ resumes: Resume[] }>(`${API_BASE}/resumes`).subscribe((res) => {
      this.resumes.set(res.resumes);
      this.resumes_loaded.set(true);
      if (res.resumes.length) this.selectResume(res.resumes[0].id);
    });
  }

  selectResume(id: number) {
    this.selected_resume_id.set(id);
    this.current_matches.set(null);
    this.loadMatches(id);
  }

  // GET /resumes/:id/job-matches: reopens saved matches without a new AI request.
  loadMatches(id: number) {
    this.loading.set('load');
    this.error.set('');
    this.error_kind.set(null);

    this.http_client.get<{ jobMatches: JobMatchesResult | null }>(`${API_BASE}/resumes/${id}/job-matches`).subscribe({
      next: (res) => {
        if (this.selected_resume_id() !== id) return;
        this.current_matches.set(res.jobMatches);
        this.loading.set(null);
      },
      error: (err) => {
        if (this.selected_resume_id() !== id) return;
        this.error.set(err?.error?.error ?? 'Could not load saved job matches.');
        this.error_kind.set('load');
        this.loading.set(null);
      },
    });
  }

  // POST /resumes/:id/job-matches: new AI request. On error the backend saves nothing, so any
  // earlier matches stay on screen.
  generateMatches() {
    const id = this.selected_resume_id();
    if (id === null) return;

    this.loading.set('generate');
    this.error.set('');
    this.error_kind.set(null);

    this.http_client.post<{ jobMatches: JobMatchesResult }>(`${API_BASE}/resumes/${id}/job-matches`, {}).subscribe({
      next: (res) => {
        if (this.selected_resume_id() !== id) return;
        this.current_matches.set(res.jobMatches);
        this.loading.set(null);
      },
      error: (err) => {
        if (this.selected_resume_id() !== id) return;
        this.error.set(err?.error?.error ?? 'Could not find job matches. Please try again.');
        this.error_kind.set('generate');
        this.loading.set(null);
      },
    });
  }

  generatedAt(createdAt: string): Date {
    return parseServerTime(createdAt);
  }
}
