import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { API_BASE, AuthService } from './auth.service';
import { Analytics } from './analytics/analytics.component';
import { ApplicationHistory } from './application-history/application-history';
import { Application, ApplicationStats } from './application-stats.model';
import { routes } from './app.routes';

// Acceptance tests for US-21 (#144): job seeker application analytics and status history (frontend).
// The component details are also covered in analytics.component.spec.ts and application-history.spec.ts.

const STATS: ApplicationStats = {
  total: 5,
  byStatus: [
    { status: 'Applied', count: 2, percent: 40 },
    { status: 'Under Review', count: 1, percent: 20 },
    { status: 'Interview', count: 1, percent: 20 },
    { status: 'Offered', count: 0, percent: 0 },
    { status: 'Rejected', count: 1, percent: 20 },
  ],
  submittedLast7Days: 2,
  submittedLast30Days: 4,
  responded: 3,
  responseRate: 60,
  perWeek: [
    { weekStart: '2026-11-02', count: 1 },
    { weekStart: '2026-11-09', count: 0 },
    { weekStart: '2026-11-16', count: 2 },
    { weekStart: '2026-11-23', count: 2 },
  ],
  postings: { open: 4, closed: 1 },
};

const APPS: Application[] = [
  { id: 21, jobTitle: 'Backend Developer', status: 'Interview', appliedAt: '2026-11-03 10:00:00' },
  { id: 22, jobTitle: 'QA Analyst', status: 'Applied', appliedAt: '2026-11-24 10:00:00' },
];

describe('US-21 acceptance: analytics dashboard', () => {
  let fixture: ComponentFixture<Analytics>;
  let http: HttpTestingController;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Analytics],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(Analytics);
    http = TestBed.inject(HttpTestingController);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function load(stats: ApplicationStats, apps: Application[] = APPS) {
    http.expectOne(`${API_BASE}/applications/stats`).flush({ stats });
    http.expectOne(`${API_BASE}/applications`).flush({ applications: apps });
    fixture.detectChanges();
  }

  const tile = (label: string) =>
    [...el.querySelectorAll('app-metric-tile')].find((t) => t.querySelector('.tile-label')?.textContent === label);
  const tileValue = (label: string) => tile(label)?.querySelector('.tile-value')?.textContent?.trim();

  it('US-21 AT-1: shows each status with its count and percentage, and they add up to the total', () => {
    load(STATS);
    const rows = [...el.querySelectorAll('.status-table tbody tr')].map((r) => [...r.children].map((c) => c.textContent!.trim()));
    expect(rows).toEqual([
      ['Applied', '2', '40%'],
      ['Under Review', '1', '20%'],
      ['Interview', '1', '20%'],
      ['Offered', '0', '0%'],
      ['Rejected', '1', '20%'],
    ]);
    expect(rows.reduce((n, r) => n + Number(r[1]), 0)).toBe(Number(tileValue('Total applications')));
    expect(rows.reduce((n, r) => n + parseFloat(r[2]), 0)).toBe(100);
  });

  it('US-21 AT-2: shows the total, last 7 and 30 days, response rate, open postings, and a per-week chart', () => {
    load(STATS);
    expect(tileValue('Total applications')).toBe('5');
    expect(tileValue('Last 7 days')).toBe('2');
    expect(tileValue('Last 30 days')).toBe('4');
    expect(tileValue('Response rate')).toBe('60%');
    expect(tileValue('Postings still open')).toBe('4');

    const chart = el.querySelector('app-chart-view');
    expect(chart?.querySelector('figcaption')?.textContent).toContain('Applications per week');
    expect(chart?.querySelector('canvas')).not.toBeNull();
    const weeks = [...chart!.querySelectorAll('.chart-data tr')].map((r) => [...r.children].map((c) => c.textContent!.trim()));
    expect(weeks).toEqual([
      ['2026-11-02', '1'],
      ['2026-11-09', '0'],
      ['2026-11-16', '2'],
      ['2026-11-23', '2'],
    ]);
  });

  it("US-21 AT-3: expanding an application shows its status history in date order, each with its date", () => {
    load(STATS);
    const row = el.querySelectorAll<HTMLDetailsElement>('details.history-app')[0];
    expect(row.querySelector('summary')?.textContent).toContain('Backend Developer');

    row.open = true;
    row.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    http.expectOne(`${API_BASE}/applications/21/history`).flush({
      history: [
        { status: 'Applied', changedAt: '2026-11-03 10:00:00', changedBy: 'applicant' },
        { status: 'Under Review', changedAt: '2026-11-06 14:00:00', changedBy: 'recruiter' },
        { status: 'Interview', changedAt: '2026-11-12 09:30:00', changedBy: 'recruiter' },
      ],
    });
    fixture.detectChanges();

    const items = [...row.querySelectorAll('.history-list li')].map((li) => li.textContent!);
    expect(items.map((t) => t.match(/Applied|Under Review|Interview/)?.[0])).toEqual(['Applied', 'Under Review', 'Interview']);
    expect(items[0]).toContain('Nov 3, 2026');
    expect(items[1]).toContain('Nov 6, 2026');
    expect(items[2]).toContain('Nov 12, 2026');
  });

  it('US-21 AT-4: with no applications, shows an empty state linking to the job search and no charts', () => {
    const empty: ApplicationStats = {
      ...STATS,
      total: 0,
      byStatus: STATS.byStatus.map((b) => ({ ...b, count: 0, percent: 0 })),
      submittedLast7Days: 0,
      submittedLast30Days: 0,
      responded: 0,
      responseRate: 0,
      perWeek: STATS.perWeek.map((w) => ({ ...w, count: 0 })),
      postings: { open: 0, closed: 0 },
    };
    load(empty, []);

    expect(el.querySelector('.empty-state')?.textContent).toContain("You haven't applied to any jobs yet.");
    expect(el.querySelector('.empty-state a')?.getAttribute('href')).toBe('/jobs');
    expect(el.querySelector('app-chart-view')).toBeNull();
    expect(el.querySelector('app-sankey-view')).toBeNull();
    expect(el.querySelector('app-metric-tile')).toBeNull();
    expect(el.querySelector('.status-table')).toBeNull();
  });
});

describe('US-21 acceptance: access to someone else\'s data', () => {
  it("US-21 AT-5: if the server refuses an application's history, no history is shown, only an error", () => {
    TestBed.configureTestingModule({
      imports: [ApplicationHistory],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(ApplicationHistory);
    fixture.componentRef.setInput('applicationId', 99);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    http.expectOne(`${API_BASE}/applications/99/history`).flush({ error: 'Application not found' }, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Could not load history.');
    expect(el.querySelector('.history-list')).toBeNull();
    http.verify();
  });

  it('US-21 AT-5: only logged-in job seekers can open the analytics page; others are redirected before any data is requested', async () => {
    let user: { id: number; email: string; role: 'job_seeker' | 'recruiter'; createdAt: string } | null = null;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
        { provide: AuthService, useValue: { isLoggedIn: () => user !== null, getUser: () => user, currentUser: () => user } },
      ],
    });
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);

    await router.navigateByUrl('/applications/analytics');
    expect(router.url).toBe('/login');

    user = { id: 2, email: 'recruiter@test.com', role: 'recruiter', createdAt: '' };
    await router.navigateByUrl('/applications/analytics');
    expect(router.url).toBe('/recruiter/postings');

    user = { id: 1, email: 'seeker@test.com', role: 'job_seeker', createdAt: '' };
    await router.navigateByUrl('/applications/analytics');
    expect(router.url).toBe('/applications/analytics');

    http.expectNone(`${API_BASE}/applications/stats`);
    http.verify();
  });
});
