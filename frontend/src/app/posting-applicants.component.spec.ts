import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PostingApplicants } from './posting-applicants.component';
import { API_BASE } from './auth.service';

const JOB_ID = 7;
const LIST_URL = `${API_BASE}/jobs/${JOB_ID}/applications`;
const JOB = {
  id: JOB_ID,
  title: 'Backend Developer',
  description: 'Work on the API',
  location: 'Montreal, QC',
  category: 'Engineering',
  deadline: '2026-12-31',
  status: 'open',
  createdAt: '2026-10-01T12:00:00Z',
};

const ADA = {
  id: 1,
  applicantEmail: 'ada@test.com',
  applicantName: 'Ada Lovelace',
  applicantHeadline: 'Backend dev',
  resumeId: null as number | null,
  resumeFilename: null as string | null,
  status: 'Applied',
  appliedAt: '2026-10-01T12:00:00Z',
};

const GRACE = {
  ...ADA,
  id: 2,
  applicantEmail: 'grace@test.com',
  applicantName: 'Grace Hopper',
  status: 'Interview',
};

// Form controls with no associated <label> (static analysis D8, Web:InputWithoutLabelCheck).
function unlabelledControls(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll<HTMLInputElement>('input, select, textarea'))
    .filter((c) => !c.labels?.length)
    .map((c) => c.outerHTML);
}

describe('PostingApplicants', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  // Opens the applicants page for job 7 and answers its first "load applicants" request.
  async function openPage(applicants = [ADA, GRACE]) {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/recruiter/postings/${JOB_ID}/applicants`, PostingApplicants);
    http = TestBed.inject(HttpTestingController);

    http.expectOne(`${API_BASE}/jobs/${JOB_ID}`).flush({ job: JOB });
    const req = http.expectOne((r) => r.url === LIST_URL);
    expect(req.request.method).toBe('GET');
    req.flush({ applications: applicants });
    await render();
  }

  async function render() {
    harness.detectChanges();
    await harness.fixture.whenStable();
  }

  function page(): HTMLElement {
    return harness.routeNativeElement as HTMLElement;
  }

  function names(): string[] {
    return Array.from(page().querySelectorAll('.applicant-row h2')).map((el) => el.textContent!.trim());
  }

  function firstDropdown(): HTMLSelectElement {
    return page().querySelector('.applicant-row select') as HTMLSelectElement;
  }

  // Simulates a recruiter picking a new status in the first applicant's dropdown.
  async function chooseStatus(status: string) {
    const select = firstDropdown();
    select.value = status;
    select.dispatchEvent(new Event('change'));
    await render();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'recruiter/postings/:id/applicants', component: PostingApplicants }]),
      ],
    }).compileComponents();
  });

  // Fails the test if the page made a request we didn't expect (or skipped one we did).
  afterEach(() => http.verify());

  it('labels each status dropdown, in the list and in the review panel', async () => {
    await openPage();
    expect(unlabelledControls(page())).toEqual([]);
    expect(page().querySelector<HTMLSelectElement>('#status-1')!.labels![0].textContent).toBe('Status for Ada Lovelace');

    page().querySelector<HTMLButtonElement>('.review-button')!.click();
    http.expectOne(`${API_BASE}/jobs/${JOB_ID}/applications/${ADA.id}`).flush({
      application: { id: ADA.id, jobId: JOB_ID, status: 'Applied', appliedAt: ADA.appliedAt, updatedAt: ADA.appliedAt, resumeId: null, resumeFilename: null },
      candidate: { email: ADA.applicantEmail, fullName: ADA.applicantName, headline: null, location: null, phone: null, bio: null },
      otherApplications: [],
    });
    await render();
    expect(page().querySelector('#review-status')).not.toBeNull();
    expect(unlabelledControls(page())).toEqual([]);
  });

  it('loads and shows the applicants for the posting', async () => {
    await openPage();

    expect(names()).toEqual(['Ada Lovelace', 'Grace Hopper']);
  });

  it("shows the posting's details above the applicants", async () => {
    await openPage();

    const summary = page().querySelector('.posting-summary')!.textContent!.replace(/\s+/g, ' ');
    expect(summary).toContain('Backend Developer');
    expect(summary).toContain('Montreal, QC · Engineering');
    expect(summary).toContain('Deadline 2026-12-31');
    expect(summary).toContain('open');
  });

  it("shows each applicant's email, name, headline, applied date and resume filename", async () => {
    await openPage([{ ...ADA, resumeId: 5, resumeFilename: 'ada-cv.pdf' }]);

    const row = page().querySelector('.applicant-row')!.textContent!.replace(/\s+/g, ' ');
    expect(row).toContain('Ada Lovelace');
    expect(row).toContain('ada@test.com · Backend dev');
    expect(row).toContain('Applied 2026-10-01');
    expect(row).toContain('Resume: ada-cv.pdf');
  });

  it('shows an empty state when there are no applicants', async () => {
    await openPage([]);

    expect(names()).toEqual([]);
    expect(page().textContent).toContain('No applicants yet.');
  });

  it('filters applicants by status', async () => {
    await openPage();

    const interviewButton = Array.from(page().querySelectorAll<HTMLButtonElement>('.status-filter button')).find(
      (b) => b.textContent!.trim() === 'Interview',
    )!;
    interviewButton.click();

    const req = http.expectOne((r) => r.url === LIST_URL);
    expect(req.request.params.get('status')).toBe('Interview');
    req.flush({ applications: [GRACE] });
    await render();

    expect(names()).toEqual(['Grace Hopper']);
  });

  it('saves a status change and reloads the list', async () => {
    await openPage();

    await chooseStatus('Interview');

    const patch = http.expectOne(`${API_BASE}/applications/${ADA.id}`);
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({ status: 'Interview' });
    patch.flush({});

    // After a successful save, the page reloads the list from the server.
    http.expectOne((r) => r.url === LIST_URL).flush({ applications: [{ ...ADA, status: 'Interview' }, GRACE] });
    await render();

    expect(firstDropdown().value).toBe('Interview');
    expect(page().querySelector('.alert-error')).toBeNull();
  });

  it('reverts the dropdown and shows an error when saving the status fails', async () => {
    await openPage();

    await chooseStatus('Rejected');

    http
      .expectOne(`${API_BASE}/applications/${ADA.id}`)
      .flush({ error: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
    await render();

    // Back to the status that is actually saved, and the user is told why.
    expect(firstDropdown().value).toBe('Applied');
    expect(page().querySelector('.alert-error')?.textContent).toContain('Server error');
    // No reload happens after a failure (http.verify() in afterEach checks this).
  });

  // US-23 Blind Resume Mode (#203). Full flows are in us23-acceptance.spec.ts.
  it('shows a masked applicant without an email, filename or "View resume"', async () => {
    await openPage([
      { ...ADA, applicantEmail: null as unknown as string, applicantName: 'Candidate #1', resumeId: 5, resumeFilename: 'ada-cv.pdf', masked: true } as typeof ADA,
    ]);

    const row = page().querySelector('.applicant-row')!.textContent!.replace(/\s+/g, ' ');
    expect(names()).toEqual(['Candidate #1']);
    expect(row).toContain('Backend dev');
    expect(row).not.toContain(' · Backend dev'); // no separator left over from the missing email
    expect(row).toContain('Resume hidden until Interview');
    expect(row).not.toContain('ada-cv.pdf');
    expect(page().querySelector('.applicant-row button.btn-secondary')).toBeNull();
  });

  it('shows the Blind Resume Mode buttons with the saved mode pressed (Off for a posting without one)', async () => {
    await openPage();

    const buttons = Array.from(page().querySelectorAll('.blind-options button'));
    expect(buttons.map((b) => b.textContent!.trim())).toEqual(['Off', 'Standard', 'Strict']);
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
  });

  it('shown() says "Hidden" only for a field Blind Resume Mode removed', () => {
    const component = TestBed.createComponent(PostingApplicants).componentInstance;
    expect(component.shown('514-555-0142', true)).toBe('514-555-0142');
    expect(component.shown(null, true)).toBe('Hidden');
    expect(component.shown(null, false)).toBe('—');
    http = TestBed.inject(HttpTestingController);
  });
});
