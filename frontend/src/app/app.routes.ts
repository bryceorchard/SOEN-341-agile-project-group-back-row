import { Routes } from '@angular/router';
import { Login } from './login.component';
import { Profile } from './profile.component';
import { Jobs } from './jobs.component';
import { JobDetail } from './job-detail.component';
import { JobMatches } from './job-matches.component';
import { MyApplications } from './my-applications.component';
import { RecruiterPostings } from './recruiter-postings.component';
import { PostingApplicants } from './posting-applicants.component';
import { authGuard, roleGuard } from './guards';
import { Notifications } from './notifications.component';

export const routes: Routes = [
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'profile',
    component: Profile,
    canActivate: [authGuard],
  },
  {
    path: 'jobs',
    component: Jobs,
  },
  {
    path: 'jobs/:id',
    component: JobDetail,
  },
  {
    path: 'applications',
    component: MyApplications,
    canActivate: [authGuard, roleGuard('job_seeker')],
  },
  {
    path: 'job-matches',
    component: JobMatches,
    canActivate: [authGuard, roleGuard('job_seeker')],
  },
  {
    // Lazy so chart.js stays out of the initial bundle.
    path: 'applications/analytics',
    loadComponent: () => import('./analytics/analytics.component').then((m) => m.Analytics),
    canActivate: [authGuard, roleGuard('job_seeker')],
  },
  {
    path: 'recruiter/postings',
    component: RecruiterPostings,
    canActivate: [authGuard, roleGuard('recruiter')],
  },
  {
    path: 'recruiter/postings/:id/applicants',
    component: PostingApplicants,
    canActivate: [authGuard, roleGuard('recruiter')],
  },
  {
  path: 'notifications',
  component: Notifications,
  canActivate: [authGuard],
  },
  {
    path: '',
    redirectTo: '/jobs',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/jobs',
  },
];
