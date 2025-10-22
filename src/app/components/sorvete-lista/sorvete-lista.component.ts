import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SorveteService } from '../../services/sorvete.service';
import { Sorvete } from '../../models/sorvete.model';
import { SorveteFormComponent } from '../sorvete-form/sorvete-form';
import { DashboardComponent } from '../dashboard/dashboard';

@Component({
  selector: 'app-sorvete-lista',
  standalone: true,
  imports: [CommonModule, SorveteFormComponent, FormsModule, DashboardComponent],
  templateUrl: './sorvete-lista.component.html',
  styleUrl: './sorvete-lista.component.css'
})
export class SorveteListaComponent implements OnInit {
  
  sorvetes: Sorvete[] = [];
  sorvetesFiltrados: Sorvete[] = []; // ← NOVO
  carregando: boolean = false;
  erro: string = '';
  mostrarFormulario: boolean = false;
  sorveteParaEditar?: Sorvete;
  mostrarDashboard: boolean = false;  

  termoBusca: string = '';
  filtroEstoque: string = 'todos';
  precoMin: number = 0;
  precoMax: number = 1000;

  constructor(private sorveteService: SorveteService) { }

  ngOnInit(): void {
    this.carregarSorvetes();
  }

  carregarSorvetes(): void {
    this.carregando = true;
    this.erro = '';
    
    this.sorveteService.listarTodos().subscribe({
      next: (data) => {
        this.sorvetes = data;
        this.sorvetesFiltrados = data;
        this.aplicarFiltros();
        this.carregando = false;
        console.log('✅ Sorvetes carregados:', data);
      },
      error: (err) => {
        this.erro = 'Erro ao carregar sorvetes. Verifique se a API está rodando!';
        this.carregando = false;
        console.error('❌ Erro:', err);
      }
    });
  }

  aplicarFiltros(): void {
    let resultado = [...this.sorvetes];

    // Filtro de busca por sabor
    if (this.termoBusca.trim() !== '') {
      resultado = resultado.filter(s => 
        s.sabor.toLowerCase().includes(this.termoBusca.toLowerCase())
      );
    }

    // Filtro de estoque
    if (this.filtroEstoque === 'estoque') {
      resultado = resultado.filter(s => s.emEstoque === true);
    } else if (this.filtroEstoque === 'sem-estoque') {
      resultado = resultado.filter(s => s.emEstoque === false);
    }

    // Filtro de preço
    resultado = resultado.filter(s => 
      s.preco >= this.precoMin && s.preco <= this.precoMax
    );

    this.sorvetesFiltrados = resultado;
  }

  limparFiltros(): void {
    this.termoBusca = '';
    this.filtroEstoque = 'todos';
    this.precoMin = 0;
    this.precoMax = 1000;
    this.aplicarFiltros();
  }

  abrirFormularioNovo(): void {
    this.sorveteParaEditar = undefined;
    this.mostrarFormulario = true;
  }

  abrirFormularioEditar(sorvete: Sorvete): void {
    this.sorveteParaEditar = sorvete;
    this.mostrarFormulario = true;
  }

  fecharFormulario(): void {
    this.mostrarFormulario = false;
    this.sorveteParaEditar = undefined;
  }

  aoSalvarSorvete(): void {
    this.carregarSorvetes();
  }

  deletarSorvete(id: number | undefined): void {
    if (!id) return;
    
    if (confirm('Deseja realmente deletar este sorvete?')) {
      this.sorveteService.deletar(id).subscribe({
        next: () => {
          alert('✅ Sorvete deletado com sucesso!');
          this.carregarSorvetes();
        },
        error: (err) => {
          alert('❌ Erro ao deletar sorvete!');
          console.error('Erro:', err);
        }
      });
    }
  }

    irParaDashboard(): void {
    this.mostrarDashboard = true;
  }

    voltarParaLista(): void {
    this.mostrarDashboard = false;
  }
}