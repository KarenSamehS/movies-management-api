import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule],
  template: `
    <h1 class="page-title" tabindex="-1">Page not found</h1>
    <p>There is no page at this address.</p>
    <a mat-flat-button routerLink="/movies">Go to all movies</a>
  `,
})
export class NotFound {}
