import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { fakeToken } from '../testing/test-helpers';
import { App } from './app';

describe('App', () => {
  async function render(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => localStorage.clear());

  it('shows Log in and Sign up when logged out', async () => {
    const toolbar = (await render()).querySelector('mat-toolbar')?.textContent ?? '';
    expect(toolbar).toContain('Log in');
    expect(toolbar).toContain('Sign up');
    expect(toolbar).not.toContain('Add movie');
  });

  it('greets the user and shows Add movie when logged in', async () => {
    localStorage.setItem('movies.token', fakeToken());
    localStorage.setItem('movies.user', JSON.stringify({ id: 1, name: 'Karen', email: 'a@b.com' }));

    const toolbar = (await render()).querySelector('mat-toolbar')?.textContent ?? '';
    expect(toolbar).toContain('Hi, Karen');
    expect(toolbar).toContain('Add movie');
  });
});
