import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogStore } from '../services/catalog.store';
import { FederationDirectoryComponent } from './federation-directory.component';

interface WorkflowStep {
  num: string;
  title: string;
  body: string;
}

const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    num: '01',
    title: 'Inspect what exists',
    body: 'Browse active federations and versioned Common Data Elements (CDEs): groups, variables, data types, units, ranges, and allowed values.',
  },
  {
    num: '02',
    title: 'Records stay in hospitals',
    body: 'Each participating medical center maps its cohort to the shared variable definitions locally. Patient-level records never leave the hospital.',
  },
  {
    num: '03',
    title: 'Analyses run on site',
    body: 'Authorized researchers run statistical and analytical workflows in MIP; computation travels to each center and only aggregated results are combined.',
  },
];

@Component({
  selector: 'mip-overview',
  standalone: true,
  imports: [RouterLink, FederationDirectoryComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap hero">
      <div class="copy">
        <p class="eyebrow">MIP Data Catalog</p>
        <h1>Explore the frontiers of clinical discovery.</h1>
        <p class="lead">
          Discover decentralized real-world clinical data across medical centers. Inspect federations, pathologies, and their
          variables in this metadata-only catalog. Patient records never leave the hospital
          while MIP runs privacy-preserving federated analyses on site.
        </p>
        <div class="cta">
          <a class="btn btn-primary" routerLink="/pathology">Explore pathologies</a>
          <a class="btn" routerLink="/" fragment="federations">Browse federations</a>
        </div>
        <p class="trust">
          Metadata only · No patient records · <a routerLink="/" fragment="about">How MIP works</a>
        </p>
      </div>
    </section>

    <mip-federation-directory />

    <section class="about" id="about" aria-labelledby="ab-h">
      <div class="wrap">
        <header class="about-head">
          <p class="eyebrow">About MIP</p>
          <h2 id="ab-h">How federated discovery works</h2>
          <p class="about-lead">
            The Medical Informatics Platform (MIP) enables multi-center clinical research without centralizing
            patient records. This public catalog exposes the structural metadata you need to assess feasibility
            and design a study.
          </p>
        </header>

        <ol class="steps" aria-label="How MIP works">
          @for (step of steps; track step.num) {
            <li class="step">
              <span class="step-num num" aria-hidden="true">{{ step.num }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.body }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
  styleUrl: './overview.component.css',
})
export class OverviewComponent implements OnInit {
  protected store = inject(CatalogStore);
  protected readonly steps = WORKFLOW_STEPS;

  ngOnInit(): void {
    this.store.ensureLoaded();
  }
}
