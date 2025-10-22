import { Component } from '@angular/core';
import { SorveteListaComponent } from './components/sorvete-lista/sorvete-lista.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SorveteListaComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'sorveteria-frontend';
}