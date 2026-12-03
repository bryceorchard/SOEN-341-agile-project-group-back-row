import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE, AuthService } from './auth.service';
import { Feedback, Profile } from './profile.component';

// Acceptance tests for US-10 (#147): AI resume feedback on the Profile page (frontend).
// The feedback panel's details are also covered in profile.component.spec.ts ("Profile AI Feedback").

const SEEKER = { id: 1, email: 'seeker@test.com', role: 'job_seeker' as const, createdAt: '' };
const RESUME = { id: 101, originalFilename: 'my-resume.pdf', fileType: 'application/pdf', uploadedAt: '2026-11-01 12:00:00' };
const FEEDBACK_URL = `${API_BASE}/resumes/101/feedback`;

const FEEDBACK: Feedback = {
  resumeId: 101,
  createdAt: '2026-11-20 15:30:00',
  model: 'mock',
  promptVersion: 'resume-feedback-v3',
  isResume: true,
  summary: 'A clear backend resume with measurable results.',
  strengths: [{ point: 'Results are quantified', evidence: 'Cut p95 latency from 1.8 s to 350 ms' }],
  improvements: [
    { section: 'experience', priority: 'high', excerpt: 'Fixed 35 bugs', issue: 'Counts tasks, not impact.', suggestion: 'Say what fixing them changed.' },
    { section: 'skills', priority: 'medium', excerpt: '', issue: 'No testing tools listed.', suggestion: 'Add the test frameworks you used.' },
    { section: 'experience', priority: 'low', excerpt: 'Team player', issue: 'Generic phrase.', suggestion: 'Show it with an example.' },
  ],
  rewordings: [],
};

describe('US-10 acceptance', () => {
  let fixture: ComponentFixture<Profile>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: AuthService, useValue: { currentUser: signal(SEEKER) } }],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
    http.expectOne(`${API_BASE}/resumes`).flush({ resumes: [RESUME] });
    http.expectOne(`${API_BASE}/saved-jobs`).flush({ savedJobs: [] });
    http.expectOne(`${API_BASE}/profile`).flush({ profile: {} });
    await render();
  });

  afterEach(() => http.verify());

  async function render() {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const el = () => fixture.nativeElement as HTMLElement;
  const panel = () => el().querySelector('.feedback-panel') as HTMLElement | null;

  async function click(label: string) {
    const button = Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.trim() === label);
    if (!button) throw new Error(`Button "${label}" not found`);
    button.click();
    await render();
  }

  // Opens the AI feedback panel; the page first checks for saved feedback with a GET.
  async function openPanel(saved: Feedback | null) {
    await click('AI feedback');
    http.expectOne({ method: 'GET', url: FEEDBACK_URL }).flush({ feedback: saved });
    await render();
  }

  it('US-10 AT-1: requesting feedback shows a summary, strengths, improvements grouped by section with priorities, and the generation date', async () => {
    await openPanel(null);
    await click('Get AI feedback');
    http.expectOne({ method: 'POST', url: FEEDBACK_URL }).flush({ feedback: FEEDBACK }, { status: 201, statusText: 'Created' });
    await render();

    const body = panel()!.querySelector('.feedback-body')!;
    expect(body.querySelector('.feedback-summary')?.textContent).toContain('A clear backend resume with measurable results.');
    expect(body.textContent).toContain('Results are quantified');
    expect(body.textContent).toContain('Cut p95 latency from 1.8 s to 350 ms');

    const groups = Array.from(body.querySelectorAll('.feedback-group'));
    expect(groups.map((g) => g.querySelector('h5')?.textContent?.trim())).toEqual(['Experience', 'Skills']);
    expect(Array.from(groups[0].querySelectorAll('.badge')).map((b) => b.textContent?.trim())).toEqual(['high', 'low']);
    expect(groups[1].querySelector('.badge')?.textContent?.trim()).toBe('medium');

    expect(body.querySelector('.feedback-header')?.textContent).toMatch(/Generated Nov 20, 2026/);
  });

  it('US-10 AT-2: coming back to a resume shows its saved feedback with only a GET, and never sends a new AI request', async () => {
    await openPanel(FEEDBACK);
    expect(panel()!.querySelector('.feedback-summary')?.textContent).toContain('A clear backend resume with measurable results.');
    expect(panel()!.textContent).toContain('Generated');

    // Closing and reopening uses what was already loaded: no request at all.
    await click('Hide AI feedback');
    await click('AI feedback');
    expect(panel()!.querySelector('.feedback-summary')?.textContent).toContain('A clear backend resume with measurable results.');

    http.expectNone({ method: 'POST', url: FEEDBACK_URL });
    http.expectNone({ method: 'GET', url: FEEDBACK_URL });
  });

  it('US-10 AT-3: when the AI service is unavailable, the user sees a clear error and no feedback is shown', async () => {
    await openPanel(null);
    await click('Get AI feedback');
    http
      .expectOne({ method: 'POST', url: FEEDBACK_URL })
      .flush({ error: 'The AI service is unavailable right now. Please try again later.' }, { status: 503, statusText: 'Service Unavailable' });
    await render();

    expect(panel()!.querySelector('[role="alert"]')?.textContent).toContain('The AI service is unavailable right now. Please try again later.');
    expect(panel()!.querySelector('.feedback-body')).toBeNull();
    expect(Array.from(panel()!.querySelectorAll('button')).some((b) => b.textContent?.trim() === 'Try again')).toBe(true);
  });

  it('US-10 AT-3: when the resume has no readable text, the user sees a clear error and no feedback is shown', async () => {
    await openPanel(null);
    await click('Get AI feedback');
    http
      .expectOne({ method: 'POST', url: FEEDBACK_URL })
      .flush({ error: "This resume doesn't contain any readable text" }, { status: 422, statusText: 'Unprocessable Entity' });
    await render();

    expect(panel()!.querySelector('[role="alert"]')?.textContent).toContain("This resume doesn't contain any readable text");
    expect(panel()!.querySelector('.feedback-body')).toBeNull();
  });

  it("US-10 AT-4: if the server refuses access to the resume's feedback, only an error is shown and no AI request is offered", async () => {
    await click('AI feedback');
    http.expectOne({ method: 'GET', url: FEEDBACK_URL }).flush({ error: 'Resume not found' }, { status: 404, statusText: 'Not Found' });
    await render();

    expect(panel()!.querySelector('[role="alert"]')?.textContent).toContain('Resume not found');
    expect(panel()!.querySelector('.feedback-body')).toBeNull();
    expect(Array.from(panel()!.querySelectorAll('button')).some((b) => b.textContent?.trim() === 'Get AI feedback')).toBe(false);
    http.expectNone({ method: 'POST', url: FEEDBACK_URL });
  });

  it('US-10 AT-5: before requesting feedback, the user sees a privacy notice that the resume text is sent to an external AI service', async () => {
    await openPanel(null);

    const start = panel()!.querySelector('.feedback-start')!;
    const notice = start.querySelector('.feedback-notice')?.textContent ?? '';
    expect(notice).toContain('the text of this resume is sent to an external AI service');
    expect(start.querySelector('button')?.textContent?.trim()).toBe('Get AI feedback'); // the notice is right next to the action
    http.expectNone({ method: 'POST', url: FEEDBACK_URL }); // nothing is sent until the user clicks
  });
});
