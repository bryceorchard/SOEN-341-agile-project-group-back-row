import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { signal } from '@angular/core';
import { API_BASE, AuthService } from './auth.service';
import { Jobs, buildJobsQuery } from './jobs.component';

describe('buildJobsQuery', () => {
  it('returns an empty object when no filters are set', () => {
    expect(buildJobsQuery({ keyword: '', location: '', category: '' })).toEqual({});
  });

  it('includes only the filters that have a value', () => {
    expect(buildJobsQuery({ keyword: 'backend', location: '', category: '' })).toEqual({
      keyword: 'backend',
    });
  });

  it('includes all three filters when all are set', () => {
    expect(buildJobsQuery({ keyword: 'backend', location: 'Montreal', category: 'Engineering' })).toEqual({
      keyword: 'backend',
      location: 'Montreal',
      category: 'Engineering',
    });
  });

  it('treats null/undefined filters the same as empty', () => {
    expect(buildJobsQuery({ keyword: null, location: undefined, category: '' })).toEqual({});
  });
});

// Form controls with no associated <label> (static analysis D8, Web:InputWithoutLabelCheck).
function unlabelledControls(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll<HTMLInputElement>('input, select, textarea'))
    .filter((c) => !c.labels?.length)
    .map((c) => c.outerHTML);
}

describe('Jobs page: filters round-trip through the URL', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([{ path: 'jobs', component: Jobs }])],
    }).compileComponents();
  });

  afterEach(() => http.verify());

  async function open(url: string): Promise<Jobs> {
    harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, Jobs);
    http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_BASE}/jobs/categories`).flush({ categories: ['Engineering', 'Design'] });
    return page;
  }

  function expectJobsRequest(params: Record<string, string>) {
    const req = http.expectOne((r) => r.url === `${API_BASE}/jobs`);
    const sent = Object.fromEntries(req.request.params.keys().map((k) => [k, req.request.params.get(k)]));
    expect(sent).toEqual(params);
    req.flush({ jobs: [] });
  }

  it('labels every filter', async () => {
    await open('/jobs');
    expectJobsRequest({});
    harness.detectChanges();
    expect(unlabelledControls(harness.routeNativeElement as HTMLElement)).toEqual([]);
  });

  it('restores the filters from the URL on load and searches with them', async () => {
    const page = await open('/jobs?keyword=backend&location=Montreal&category=Engineering');

    expect(page.filter_form.getRawValue()).toEqual({ keyword: 'backend', location: 'Montreal', category: 'Engineering' });
    expectJobsRequest({ keyword: 'backend', location: 'Montreal', category: 'Engineering' });
  });

  it('writes the filters to the URL when the user searches', async () => {
    const page = await open('/jobs');
    expectJobsRequest({});

    page.filter_form.setValue({ keyword: 'designer', location: '', category: 'Design' });
    page.search();
    expectJobsRequest({ keyword: 'designer', category: 'Design' });
    await harness.fixture.whenStable();

    const url = TestBed.inject(Router).parseUrl(TestBed.inject(Router).url);
    expect(url.queryParams).toEqual({ keyword: 'designer', category: 'Design' });
  });
});

// Acceptance coverage for US-04 (#40): saving and unsaving a job posting from the search page.
describe('Jobs page: save/unsave jobs (US-04)', () => {
  const SEEKER = { id: 1, email: 'seeker@test.com', role: 'job_seeker' as const, createdAt: '' };
  const JOBS = [
    { id: 1, title: 'Backend Developer', location: 'Montreal', category: 'Engineering', description: 'Build APIs.' },
    { id: 2, title: 'Frontend Developer', location: 'Toronto', category: 'Engineering', description: 'Build UI.' },
  ];

  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'jobs', component: Jobs }]),
        { provide: AuthService, useValue: { currentUser: signal(SEEKER) } },
      ],
    }).compileComponents();
  });

  afterEach(() => http.verify());

  async function open(savedJobIds: number[] = []) {
    harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/jobs', Jobs);
    http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_BASE}/jobs/categories`).flush({ categories: [] });
    http.expectOne(`${API_BASE}/saved-jobs`).flush({ savedJobs: savedJobIds.map((jobId) => ({ jobId })) });
    http.expectOne((r) => r.url === `${API_BASE}/jobs`).flush({ jobs: JOBS });
    harness.detectChanges();
    return page;
  }

  function saveButton(jobId: number): HTMLButtonElement {
    const root = harness.routeNativeElement as HTMLElement;
    const title = JOBS.find((j) => j.id === jobId)!.title;
    const card = Array.from(root.querySelectorAll('.job-card')).find((c) => c.querySelector('h2')?.textContent === title) as HTMLElement;
    return card.querySelector('button') as HTMLButtonElement;
  }

  it('shows a Save button for a job seeker, reflecting which jobs are already saved', async () => {
    await open([2]);
    expect(saveButton(1).textContent!.trim()).toBe('Save');
    expect(saveButton(2).textContent!.trim()).toBe('Saved');
  });

  it('saving a job POSTs to /saved-jobs/:id and flips the button to Saved', async () => {
    await open();
    saveButton(1).click();
    http.expectOne({ method: 'POST', url: `${API_BASE}/saved-jobs/1` }).flush({});
    harness.detectChanges();
    expect(saveButton(1).textContent!.trim()).toBe('Saved');
  });

  it('unsaving a job DELETEs /saved-jobs/:id and flips the button back to Save', async () => {
    await open([1]);
    saveButton(1).click();
    http.expectOne({ method: 'DELETE', url: `${API_BASE}/saved-jobs/1` }).flush({});
    harness.detectChanges();
    expect(saveButton(1).textContent!.trim()).toBe('Save');
  });

  it('a failed save shows an error and leaves the button as Save', async () => {
    await open();
    saveButton(1).click();
    http
      .expectOne({ method: 'POST', url: `${API_BASE}/saved-jobs/1` })
      .flush({ error: 'Posting is archived.' }, { status: 409, statusText: 'Conflict' });
    harness.detectChanges();
    expect(saveButton(1).textContent!.trim()).toBe('Save');
    expect((harness.routeNativeElement as HTMLElement).querySelector('.alert-error')?.textContent).toContain('Posting is archived.');
  });
});

describe('Jobs page: no Save button for a recruiter', () => {
  it('does not render a Save button when the signed-in user is a recruiter', async () => {
    const RECRUITER = { id: 2, email: 'r@test.com', role: 'recruiter' as const, createdAt: '' };
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'jobs', component: Jobs }]),
        { provide: AuthService, useValue: { currentUser: signal(RECRUITER) } },
      ],
    }).compileComponents();
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/jobs', Jobs);
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_BASE}/jobs/categories`).flush({ categories: [] });
    http.expectOne((r) => r.url === `${API_BASE}/jobs`).flush({
      jobs: [{ id: 1, title: 'Backend Developer', location: 'Montreal', category: 'Engineering', description: 'Build APIs.' }],
    });
    harness.detectChanges();
    expect((harness.routeNativeElement as HTMLElement).querySelector('.job-card button')).toBeNull();
    http.verify();
  });
});
