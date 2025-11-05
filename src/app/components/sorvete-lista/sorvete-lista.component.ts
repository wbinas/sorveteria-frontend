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

  // ← ADICIONAR propriedades de paginação:
  paginaAtual: number = 1;
  itensPorPagina: number = 6;
  totalPaginas: number = 1;
  sorvetesPaginados: Sorvete[] = [];
  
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

    // ← ADICIONAR: Recalcular paginação após filtros
    this.calcularPaginacao();

  }

  // ← ADICIONAR método de paginação:
  calcularPaginacao(): void {
    this.totalPaginas = Math.ceil(this.sorvetesFiltrados.length / this.itensPorPagina);
    
    // Se a página atual for maior que o total, voltar para página 1
    if (this.paginaAtual > this.totalPaginas) {
      this.paginaAtual = 1;
    }
    
    // Se não houver páginas, definir como 1
    if (this.totalPaginas === 0) {
      this.totalPaginas = 1;
    }
    
    this.atualizarSorvetesPaginados();
  }
  // ← ADICIONAR método para atualizar itens da página:
  atualizarSorvetesPaginados(): void {
    const inicio = (this.paginaAtual - 1) * this.itensPorPagina;
    const fim = inicio + this.itensPorPagina;
    this.sorvetesPaginados = this.sorvetesFiltrados.slice(inicio, fim);
  }
  // ← ADICIONAR métodos de navegação:
  irParaPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaAtual = pagina;
      this.atualizarSorvetesPaginados();
      window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll para o topo
    }
  }

  paginaAnterior(): void {
    if (this.paginaAtual > 1) {
      this.irParaPagina(this.paginaAtual - 1);
    }
  }

  proximaPagina(): void {
    if (this.paginaAtual < this.totalPaginas) {
      this.irParaPagina(this.paginaAtual + 1);
    }
  }

      // ← ADICIONAR método para gerar array de páginas:
  getPaginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  // ← ADICIONAR método para calcular info da paginação:
  getInfoPaginacao(): string {
    if (this.sorvetesFiltrados.length === 0) {
      return 'Nenhum sorvete encontrado';
    }
    
    const inicio = (this.paginaAtual - 1) * this.itensPorPagina + 1;
    const fim = Math.min(this.paginaAtual * this.itensPorPagina, this.sorvetesFiltrados.length);
    const total = this.sorvetesFiltrados.length;
    
    return `Mostrando ${inicio}-${fim} de ${total} sorvetes`;
  }

  limparFiltros(): void {
    this.termoBusca = '';
    this.filtroEstoque = 'todos';
    this.precoMin = 0;
    this.precoMax = 1000;
    this.paginaAtual = 1;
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