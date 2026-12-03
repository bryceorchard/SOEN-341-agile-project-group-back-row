import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { App } from './app';
import { API_BASE, AuthService } from './auth.service';
import { NotificationService } from './notification.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the nav brand', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.nav-brand')?.textContent).toContain('CareerConnect');
  });
});

@Component({ template: '' })
class Blank {}

describe('App nav active link', () => {
  const SEEKER = { id: 1, email: 'seeker@test.com', role: 'job_seeker' as const, createdAt: '' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: 'jobs', component: Blank },
          { path: 'applications', component: Blank },
          { path: 'profile', component: Blank },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { currentUser: signal(SEEKER), logout: () => {} } },
      ],
    }).compileComponents();
  });

  async function navLinksAt(url: string): Promise<Record<string, boolean>> {
    const fixture = TestBed.createComponent(App);
    const httpTesting = TestBed.inject(HttpTestingController);
    httpTesting.expectOne(`${API_BASE}/notifications/unread-count`).flush({ count: 0 });

    await TestBed.inject(Router).navigateByUrl(url);
    for (const request of httpTesting.match(`${API_BASE}/notifications/unread-count`)) {
      request.flush({ count: 0 });
    }

    fixture.detectChanges();
    await fixture.whenStable();
    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.nav-links a'));
    return Object.fromEntries(links.map((a) => [a.textContent!.trim(), a.classList.contains('active')]));
  }

  it('highlights only the link for the current page', async () => {
    expect(await navLinksAt('/applications')).toEqual({
      Jobs: false,
      'Job matches': false,
      'My applications': true,
      Analytics: false,
      Profile: false,
    });
  });

  it('keeps Jobs highlighted when the search has query params', async () => {
    expect((await navLinksAt('/jobs?keyword=backend'))['Jobs']).toBe(true);
  });
});

describe('Notification count polling', () => {
  const SEEKER = { id: 1, email: 'seeker@test.com', role: 'job_seeker' as const, createdAt: '' };
  let refreshUnreadCount: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    refreshUnreadCount = vi.fn();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { currentUser: signal(SEEKER) } },
        { provide: NotificationService, useValue: { refreshUnreadCount, unreadCount: signal(0) } },
      ],
    }).compileComponents();
  });

  afterEach(() => vi.useRealTimers());

  it('refreshes the unread count every 15 seconds', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(App);
    expect(refreshUnreadCount).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(14_999);
    expect(refreshUnreadCount).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(refreshUnreadCount).toHaveBeenCalledTimes(2);
    fixture.destroy();
  });
});
