import {
  ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, input, output, signal, viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Federation } from '../interfaces/federations.interface';
import { Pathology } from '../interfaces/pathology.interface';
import { IconComponent } from '../ui/icon.component';

type Fed = Federation & { pathologies: Pathology[] };

/** Entries shown before linking to the full list, so cards keep a similar height. */
const MAX_VISIBLE_PATHOLOGIES = 4;

@Component({
  selector: 'mip-federation-row',
  standalone: true,
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article [id]="'fed-' + fed().code" [attr.aria-labelledby]="'fed-' + fed().code + '-title'" tabindex="-1" [style.--line]="color()">
      <header class="head">
        <h4 [id]="'fed-' + fed().code + '-title'">{{ fed().title }}</h4>
        @if (admin()) {
          <span class="admin-icons">
            <button class="btn btn-sm btn-icon" type="button" [attr.aria-label]="'Edit ' + fed().title" (click)="edit.emit(fed())"><mip-icon name="edit" [size]="16" /></button>
            <button class="btn btn-sm btn-icon" type="button" [attr.aria-label]="'Delete ' + fed().title" (click)="remove.emit(fed())"><mip-icon name="trash" [size]="16" /></button>
          </span>
        }
      </header>
      <p #desc class="desc" [class.clamp]="!open()" [id]="'d-' + fed().code">{{ fed().description }}</p>
      @if (overflows() || open()) {
        <button class="more" type="button" [attr.aria-expanded]="open()" [attr.aria-controls]="'d-' + fed().code" (click)="open.set(!open())">
          {{ open() ? 'Show less' : 'Read more' }}
        </button>
      }
      <div class="foot">
        <p class="lbl" [id]="'m-' + fed().code">Pathologies</p>
        <ul class="pathology-list" [attr.aria-labelledby]="'m-' + fed().code">
          @for (m of visible(); track m.uuid) {
            <li>
              <a class="pathology-link" routerLink="/pathology" [queryParams]="{ federationCode: fed().code, pathologyCode: m.code, version: m.version }">
                <span class="pathology-details">
                  <strong>{{ m.label }}</strong>
                  @if (m.version) { <span class="ver muted">{{ m.version }}</span> }
                </span>
                <mip-icon name="right" [size]="14" />
              </a>
            </li>
          } @empty {
            <li class="pathology-empty muted">No released pathologies yet.</li>
          }
          @if (hidden() > 0) {
            <li class="pathology-overflow">
              <a class="pathology-more" routerLink="/pathology" [queryParams]="{ federationCode: fed().code }">
                +{{ hidden() }} more<span class="sr-only"> {{ hidden() === 1 ? 'pathology' : 'pathologies' }} in {{ fed().title }}</span>
              </a>
            </li>
          }
        </ul>
        <div class="acts">
          @if (count() > 0) {
            <a class="btn btn-primary" routerLink="/pathology" [queryParams]="{ federationCode: fed().code }">
              Explore {{ count() }} {{ count() === 1 ? 'pathology' : 'pathologies' }} <mip-icon name="right" [size]="15" /><span class="sr-only"> in {{ fed().title }}</span>
            </a>
          }
          @if (fed().url) {
            <a class="mip-link" [href]="fed().url" target="_blank" rel="noopener">Open in MIP <mip-icon name="external" [size]="15" /><span class="sr-only"> for {{ fed().title }} (opens in a new tab)</span></a>
          }
        </div>
      </div>
    </article>
  `,
  styleUrl: './federation-row.component.css',
})
export class FederationRowComponent {
  readonly fed = input.required<Fed>();
  readonly color = input('var(--line-1)');
  readonly admin = input(false);
  readonly edit = output<Fed>();
  readonly remove = output<Fed>();

  protected open = signal(false);
  protected overflows = signal(false);
  private desc = viewChild.required<ElementRef<HTMLElement>>('desc');
  protected count = computed(() => this.fed().pathologies.length);
  protected visible = computed(() => this.fed().pathologies.slice(0, MAX_VISIBLE_PATHOLOGIES));
  protected hidden = computed(() => this.count() - this.visible().length);

  constructor() {
    afterNextRender(() => {
      const el = this.desc().nativeElement;
      const measure = () => {
        if (!this.open()) this.overflows.set(el.scrollHeight > el.clientHeight + 1);
      };
      measure();
      new ResizeObserver(measure).observe(el);
    });
  }
}
