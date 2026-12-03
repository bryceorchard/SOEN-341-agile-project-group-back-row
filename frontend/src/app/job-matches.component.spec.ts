import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { API_BASE } from './auth.service';
import { JobMatches, JobMatchesResult } from './job-matches.component';

describe('JobMatches', () => {
  const RESUME_A = { id: 101, originalFilename: 'a.pdf' };
  const RESUME_B = { id: 102, originalFilename: 'b.pdf' };

  // Same shape as the toApi() in backend/src/routes/job-matches.js.
  function makeResult(overrides: Partial<JobMatchesResult> = {}): JobMatchesResult {
    return {
      resumeId: 101,
      createdAt: '2026-11-19 18:12:00',
      model: 'mock',
      promptVersion: 'job-match-v1',
      matches: [
        { jobId: 1, score: 88, reason: 'Strong overlap with your backend experience.', title: 'Backend Developer', location: 'Montreal, QC', category: 'Engineering' },
        { jobId: 3, score: 61, reason: 'Some relevant skills, different seniority level.', title: 'QA Analyst', location: null, category: 'QA' },
      ],
      ...overrides,
    };
  }

  let fixture: ComponentFixture<JobMatches>;
  let component: JobMatches;
  let http: HttpTestingController;

  async function render() {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function el(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function text(): string {
    return el().textContent ?? '';
  }

  function click(label: string) {
    const button = Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.trim() === label);
    if (!button) throw new Error(`Button "${label}" not found`);
    button.click();
  }

  function hasButton(label: string): boolean {
    return Array.from(el().querySelectorAll('button')).some((b) => b.textContent?.trim() === label);
  }

  const matchesUrl = (id: number) => `${API_BASE}/resumes/${id}/job-matches`;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobMatches],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(JobMatches);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('shows an empty state directing to the profile when there are no resumes', async () => {
    await render();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [] });
    await render();

    expect(text()).toContain('You need a resume');
    expect(el().querySelector('a[href="/profile"]')).toBeTruthy();
  });

  it('auto-selects the first resume and loads its saved matches', async () => {
    await render();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [RESUME_A, RESUME_B] });
    await render();
    expect(text()).toContain('Loading saved matches');

    http.expectOne(matchesUrl(101)).flush({ jobMatches: null });
    await render();

    expect(text()).not.toContain('Loading saved matches');
    expect(text()).toContain('Before you start');
    expect(hasButton('Find matching jobs')).toBe(true);
  });

  it('renders saved matches with title, score and reason, newest-first order preserved', async () => {
    await render();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [RESUME_A] });
    await render();
    http.expectOne(matchesUrl(101)).flush({ jobMatches: makeResult() });
    await render();

    expect(text()).toContain('Backend Developer');
    expect(text()).toContain('88% match');
    expect(text()).toContain('Strong overlap with your backend experience.');
    expect(text()).toContain('QA Analyst');
    expect(hasButton('Refresh matches')).toBe(true);
    expect(hasButton('Find matching jobs')).toBe(false);

    const links = Array.from(el().querySelectorAll('a.match-card')) as HTMLAnchorElement[];
    expect(links[0].getAttribute('href')).toBe('/jobs/1');
  });

  it('generates new matches with POST and shows a loading state while it runs', async () => {
    await render();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [RESUME_A] });
    await render();
    http.expectOne(matchesUrl(101)).flush({ jobMatches: null });
    await render();

    click('Find matching jobs');
    await render();
    expect(text()).toContain('Finding matching jobs');

    http.expectOne({ method: 'POST', url: matchesUrl(101) }).flush({ jobMatches: makeResult() });
    await render();

    expect(text()).not.toContain('Finding matching jobs');
    expect(text()).toContain('Backend Developer');
  });

  it('surfaces a load error with a retry button that re-issues the GET', async () => {
    await render();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [RESUME_A] });
    await render();
    http.expectOne(matchesUrl(101)).flush({ error: 'boom' }, { status: 500, statusText: 'Server Error' });
    await render();

    expect(text()).toContain('boom');
    expect(hasButton('Try again')).toBe(true);

    click('Try again');
    await render();
    http.expectOne(matchesUrl(101)).flush({ jobMatches: null });
    await render();
    expect(hasButton('Find matching jobs')).toBe(true);
  });

  it('keeps earlier matches on screen when a regenerate request fails', async () => {
    await render();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [RESUME_A] });
    await render();
    http.expectOne(matchesUrl(101)).flush({ jobMatches: makeResult() });
    await render();

    click('Refresh matches');
    await render();
    http.expectOne({ method: 'POST', url: matchesUrl(101) }).flush({ error: 'No open postings right now' }, { status: 422, statusText: 'Unprocessable' });
    await render();

    expect(text()).toContain('No open postings right now');
    expect(text()).toContain('Backend Developer');
  });

  it('switching resumes loads that resume\'s own matches', async () => {
    await render();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [RESUME_A, RESUME_B] });
    await render();
    http.expectOne(matchesUrl(101)).flush({ jobMatches: makeResult() });
    await render();

    const select = el().querySelector('#job-matches-resume') as HTMLSelectElement;
    select.value = String(RESUME_B.id);
    select.dispatchEvent(new Event('change'));
    await render();

    http.expectOne(matchesUrl(102)).flush({ jobMatches: null });
    await render();
    expect(hasButton('Find matching jobs')).toBe(true);
  });

  it('reads the server timestamp as UTC', () => {
    expect(component.generatedAt('2026-11-19 18:12:00').toISOString()).toBe('2026-11-19T18:12:00.000Z');
  });
});
