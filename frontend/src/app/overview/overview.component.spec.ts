import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OverviewComponent } from './overview.component';

describe('OverviewComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OverviewComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(OverviewComponent);
    fixture.detectChanges();
    http.expectOne('/services/federations').flush([]);
    http.expectOne('/services/datamodels').flush([]);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the #about landmark linked to its heading', () => {
    const el = render();
    const about = el.querySelector<HTMLElement>('section#about');
    expect(about).toBeTruthy();
    expect(about?.getAttribute('aria-labelledby')).toBe('ab-h');
    expect(el.querySelector('#ab-h')?.textContent?.trim()).toBe('How federated discovery works');
  });

  it('renders the three federated workflow steps in order', () => {
    const el = render();
    const steps = [...el.querySelectorAll<HTMLLIElement>('#about ol.steps > li.step')];
    expect(steps.length).toBe(3);
    expect(steps.map((step) => step.querySelector('.step-num')?.textContent?.trim())).toEqual(['01', '02', '03']);
    expect(steps.map((step) => step.querySelector('h3')?.textContent?.trim())).toEqual([
      'Inspect what exists',
      'Records stay in hospitals',
      'Analyses run on site',
    ]);
  });

  it('does not render a holds/never-holds or scope comparison panel', () => {
    const el = render();
    expect(el.querySelector('#about .hn')).toBeNull();
    expect(el.querySelector('#about .scope')).toBeNull();
  });
});
