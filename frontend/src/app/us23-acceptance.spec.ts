import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CandidateReview, PostingApplicants, ResumePreview } from './posting-applicants.component';
import { API_BASE } from './auth.service';

// Acceptance tests for US-23 Blind Resume Mode (#199, ATs in #213), frontend side (#203):
// the toggle and the masked candidate review on /recruiter/postings/:id/applicants.
// The masking itself is done by the API (#202); these tests check the page shows what it gets.

const JOB_ID = 7;
const JOB_URL = `${API_BASE}/jobs/${JOB_ID}`;
const LIST_URL = `${JOB_URL}/applications`;
const JOB = { id: JOB_ID, title: 'Junior Software Developer', description: 'APIs', location: null, category: null, deadline: null, status: 'open', blindMode: 'off', createdAt: '' };

const ALEX = {
  id: 11,
  applicantEmail: 'alex@test.com',
  applicantName: 'Alex Tremblay',
  applicantHeadline: 'Backend developer',
  resumeId: 5,
  resumeFilename: 'Alex_Tremblay_CV.docx',
  status: 'Applied',
  appliedAt: '2026-11-29 09:00:00',
  masked: false,
};
const BLAKE = { ...ALEX, id: 12, applicantEmail: 'blake@test.com', applicantName: 'Blake Gagnon', resumeId: 6, resumeFilename: 'Blake_CV.pdf' };
const masked = (a: typeof ALEX) => ({ ...a, applicantEmail: null, applicantName: `Candidate #${a.id}`, resumeFilename: null, masked: true });

const ALEX_REVIEW: CandidateReview = {
  application: { id: 11, jobId: JOB_ID, status: 'Applied', appliedAt: '2026-11-29 09:00:00', updatedAt: '2026-11-29 09:00:00', resumeId: 5, resumeFilename: 'Alex_Tremblay_CV.docx' },
  candidate: { email: 'alex@test.com', fullName: 'Alex Tremblay', headline: 'Backend developer', location: 'Montréal, QC', phone: '514-555-0142', bio: 'Co-op student.' },
  blind: { mode: 'off', masked: false },
  otherApplications: [{ id: 30, jobId: 8, jobTitle: 'QA Analyst', jobStatus: 'open', status: 'Applied', appliedAt: '2026-11-20 10:00:00' }],
};
const maskedReview = (mode: 'standard' | 'strict'): CandidateReview => ({
  application: { ...ALEX_REVIEW.application, resumeFilename: null },
  candidate: {
    email: null,
    fullName: 'Candidate #11',
    headline: 'Backend developer',
    location: mode === 'strict' ? null : 'Montréal, QC',
    phone: null,
    bio: 'Co-op student.',
  },
  blind: { mode, masked: true },
  otherApplications: [],
});
const PREVIEW: ResumePreview = {
  text: '[REDACTED]\nMontréal, QC · [REDACTED] · [REDACTED]\nBackend Developer Intern, Maplecrest',
  hasText: true,
  redacted: true,
  truncated: false,
};

describe('US-23 Blind Resume Mode acceptance', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'recruiter/postings/:id/applicants', component: PostingApplicants }]),
      ],
    }).compileComponents();
  });

  afterEach(() => http.verify());

  async function render() {
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  const page = () => harness.routeNativeElement as HTMLElement;
  const text = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const panel = () => page().querySelector('.review-panel');
  const names = () => Array.from(page().querySelectorAll('.applicant-row h2')).map((el) => text(el));
  // The value next to a label in the review panel's <dl>, e.g. field('Phone').
  function field(label: string): string | null {
    const dt = Array.from(panel()?.querySelectorAll('dt') ?? []).find((el) => text(el) === label);
    return dt ? text(dt.nextElementSibling) : null;
  }

  function button(label: string, root: Element = page()): HTMLButtonElement | undefined {
    return Array.from(root.querySelectorAll('button')).find((b) => text(b) === label);
  }

  async function openPage(blindMode = 'off', applicants: object[] = [ALEX, BLAKE]) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/recruiter/postings/${JOB_ID}/applicants`, PostingApplicants);
    http = TestBed.inject(HttpTestingController);
    http.expectOne(JOB_URL).flush({ job: { ...JOB, blindMode } });
    http.expectOne((r) => r.url === LIST_URL).flush({ applications: applicants });
    await render();
  }

  async function answerList(applicants: object[]) {
    http.expectOne((r) => r.url === LIST_URL).flush({ applications: applicants });
    await render();
  }

  // Answers the review request and, when the review is masked, the preview request that follows.
  async function answerReview(review: CandidateReview, preview: ResumePreview | null = PREVIEW) {
    http.expectOne(`${LIST_URL}/${review.application.id}`).flush(review);
    await render();
    if (review.blind?.masked && review.application.resumeId && preview) {
      http.expectOne(`${LIST_URL}/${review.application.id}/resume-preview`).flush({ preview });
      await render();
    }
  }

  async function openReview(row: number, review: CandidateReview, preview: ResumePreview | null = PREVIEW) {
    button('Review', page().querySelectorAll('.applicant-row')[row])!.click();
    await answerReview(review, preview);
  }

  async function chooseMode(label: 'Off' | 'Standard' | 'Strict', mode: string) {
    button(label)!.click();
    const req = http.expectOne(`${JOB_URL}/blind-mode`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ mode });
    req.flush({ job: { ...JOB, blindMode: mode } });
    await render();
  }

  const pressed = () => Array.from(page().querySelectorAll('.blind-options button')).filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => text(b));

  it('US-23 AT-1: enabling Standard masks the applicant list and shows a redacted review with contact details hidden', async () => {
    await openPage();
    expect(pressed()).toEqual(['Off']);
    expect(names()).toEqual(['Alex Tremblay', 'Blake Gagnon']);

    await chooseMode('Standard', 'standard');
    await answerList([masked(ALEX), masked(BLAKE)]);

    expect(pressed()).toEqual(['Standard']);
    expect(text(page().querySelector('.blind-help'))).toContain('hidden until you move a candidate to Interview');
    expect(names()).toEqual(['Candidate #11', 'Candidate #12']);
    const row = text(page().querySelector('.applicant-row'));
    expect(row).not.toContain('alex@test.com');
    expect(row).toContain('Resume hidden until Interview');
    expect(button('View resume')).toBeUndefined();

    await openReview(0, maskedReview('standard'));

    const review = text(panel());
    expect(text(panel()!.querySelector('h2'))).toBe('Candidate #11');
    expect(review).toContain('Blind Resume Mode (Standard)');
    expect(field('Email')).toBe('Hidden');
    expect(field('Phone')).toBe('Hidden');
    expect(field('Location')).toBe('Montréal, QC');
    expect(field('Bio')).toBe('Co-op student.');
    expect(review).toContain('Hidden until Interview. Redacted text below.');
    expect(review).toContain('Hidden while Blind Resume Mode is on.');
    expect(button('View resume', panel()!)).toBeUndefined();
    const preview = panel()!.querySelector('pre.preview-text')!.textContent!;
    expect(preview).toContain('[REDACTED]');
    expect(preview).toContain('Backend Developer Intern, Maplecrest');
  });

  it('US-23 AT-2: Strict also hides the location', async () => {
    await openPage('strict', [masked(ALEX), masked(BLAKE)]);
    expect(pressed()).toEqual(['Strict']);
    expect(text(page().querySelector('.blind-help'))).toContain('location, schools and years');

    await openReview(0, maskedReview('strict'));

    const review = text(panel());
    expect(review).toContain('Blind Resume Mode (Strict)');
    expect(field('Location')).toBe('Hidden');
  });

  it('US-23 AT-2: switching from Standard to Strict saves the preset and reloads the open review', async () => {
    await openPage('standard', [masked(ALEX), masked(BLAKE)]);
    await openReview(0, maskedReview('standard'));

    await chooseMode('Strict', 'strict');
    await answerList([masked(ALEX), masked(BLAKE)]);
    await answerReview(maskedReview('strict'));

    expect(pressed()).toEqual(['Strict']);
    expect(field('Location')).toBe('Hidden');
  });

  it('US-23 AT-3: a resume with no extractable text shows a notice instead of an empty box', async () => {
    await openPage('standard', [masked(ALEX)]);
    await openReview(0, maskedReview('standard'), { text: '', hasText: false, redacted: true, truncated: false });

    expect(text(panel()!.querySelector('.preview-empty'))).toBe('No extractable text available');
    expect(panel()!.querySelector('pre.preview-text')).toBeNull();
    expect(button('View resume', panel()!)).toBeUndefined();
  });

  it('US-23 AT-4: moving a masked candidate to Interview reveals only them', async () => {
    await openPage('standard', [masked(ALEX), masked(BLAKE)]);
    await openReview(0, maskedReview('standard'));

    const select = panel()!.querySelector('select.review-status') as HTMLSelectElement;
    select.value = 'Interview';
    select.dispatchEvent(new Event('change'));
    await render();

    const patch = http.expectOne(`${API_BASE}/applications/11`);
    expect(patch.request.body).toEqual({ status: 'Interview' });
    patch.flush({});
    await answerList([{ ...ALEX, status: 'Interview' }, masked(BLAKE)]);
    // Revealed now, so no preview request: the real file can be opened.
    await answerReview({ ...ALEX_REVIEW, application: { ...ALEX_REVIEW.application, status: 'Interview' }, blind: { mode: 'standard', masked: false } });

    expect(names()).toEqual(['Alex Tremblay', 'Candidate #12']);
    expect(text(panel()!.querySelector('h2'))).toBe('Alex Tremblay');
    expect(text(panel())).toContain('alex@test.com · Backend developer');
    expect(text(panel())).not.toContain('Blind Resume Mode (Standard)');
    expect(button('View resume', panel()!)).toBeTruthy();
    expect(panel()!.querySelector('.resume-preview')).toBeNull();
  });

  it('US-23 AT-5: turning Blind Resume Mode off restores every applicant and the open review', async () => {
    await openPage('strict', [masked(ALEX), masked(BLAKE)]);
    await openReview(0, maskedReview('strict'));

    await chooseMode('Off', 'off');
    await answerList([ALEX, BLAKE]);
    await answerReview(ALEX_REVIEW);

    expect(pressed()).toEqual(['Off']);
    expect(names()).toEqual(['Alex Tremblay', 'Blake Gagnon']);
    expect(page().querySelectorAll('.applicant-row button').length).toBeGreaterThan(0);
    expect(button('View resume', page().querySelectorAll('.applicant-row')[1])).toBeTruthy();
    expect(field('Location')).toBe('Montréal, QC');
    expect(field('Email')).toBeNull();
    expect(text(panel())).toContain('QA Analyst');
  });

  it('a failed save shows the error and leaves the mode and the list as they were', async () => {
    await openPage();

    button('Standard')!.click();
    http.expectOne(`${JOB_URL}/blind-mode`).flush({ error: 'Job not found' }, { status: 404, statusText: 'Not Found' });
    await render();

    expect(text(page().querySelector('.alert-error'))).toBe('Job not found');
    expect(pressed()).toEqual(['Off']);
    expect(names()).toEqual(['Alex Tremblay', 'Blake Gagnon']); // no reload (http.verify checks)
  });

  it('a failed preview shows the error in the panel', async () => {
    await openPage('standard', [masked(ALEX)]);
    button('Review', page().querySelector('.applicant-row')!)!.click();
    await answerReview(maskedReview('standard'), null);
    http.expectOne(`${LIST_URL}/11/resume-preview`).flush({ error: 'Resume file not found' }, { status: 404, statusText: 'Not Found' });
    await render();

    expect(text(panel()!.querySelector('.alert-error'))).toBe('Resume file not found');
  });

  it('choosing the mode that is already on sends nothing', async () => {
    await openPage('standard', [masked(ALEX)]);
    button('Standard')!.click();
    await render();
    // http.verify() in afterEach fails if a request was sent.
    expect(pressed()).toEqual(['Standard']);
  });
});
