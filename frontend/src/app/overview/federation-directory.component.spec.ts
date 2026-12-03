import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Federation } from '../interfaces/federations.interface';
import { CatalogStore } from '../services/catalog.store';
import { FederationDirectoryComponent } from './federation-directory.component';

const fed = (code: string, title: string): Federation => ({
  code,
  title,
  url: '',
  description: `${title} federation`,
  dataModelIds: [],
  institutions: 0,
  records: 0,
});

describe('FederationDirectoryComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FederationDirectoryComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function render(federations: Federation[]): HTMLElement {
    const store = TestBed.inject(CatalogStore);
    store.federations.set(federations);
    store.models.set([]);
    store.state.set('ready');
    const fixture = TestBed.createComponent(FederationDirectoryComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the three access tiers in order: public, fair, restricted', () => {
    const el = render([fed('public', 'Public'), fed('fair', 'FAIR'), fed('dementia', 'Dementia')]);
    const sections = [...el.querySelectorAll<HTMLElement>('section.tier')];
    expect(sections.map((s) => s.querySelector('h3')?.textContent?.trim())).toEqual([
      'Public',
      'FAIR',
      'Restricted',
    ]);
  });

  it('places each federation under its tier, with the rest in restricted', () => {
    const el = render([fed('public', 'Public'), fed('fair', 'FAIR'), fed('dementia', 'Dementia')]);
    expect(el.querySelector('#tier-mip-public #fed-public')).toBeTruthy();
    expect(el.querySelector('#tier-fair #fed-fair')).toBeTruthy();
    expect(el.querySelector('#tier-restricted #fed-dementia')).toBeTruthy();
  });

  it('hides tiers that have no federations after filtering', () => {
    const el = render([fed('dementia', 'Dementia')]);
    const sections = [...el.querySelectorAll<HTMLElement>('section.tier')];
    expect(sections.map((s) => s.querySelector('h3')?.textContent?.trim())).toEqual(['Restricted']);
  });
});