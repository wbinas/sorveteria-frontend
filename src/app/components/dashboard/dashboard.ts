import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SorveteService } from '../../services/sorvete.service';
import { Sorvete } from '../../models/sorvete.model';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

interface Estatisticas {
  total: number;
  emEstoque: number;
  semEstoque: number;
  precoMedio: number;
  precoMinimo: number;
  precoMaximo: number;
  maisCaro: Sorvete | null;
  maisBarato: Sorvete | null;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit, AfterViewInit {
  
  @ViewChild('graficoEstoque') graficoEstoqueRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('graficoPrecos') graficoPrecosRef!: ElementRef<HTMLCanvasElement>;
  
  sorvetes: Sorvete[] = [];
  carregando: boolean = true;
  
  estatisticas: Estatisticas = {
    total: 0,
    emEstoque: 0,
    semEstoque: 0,
    precoMedio: 0,
    precoMinimo: 0,
    precoMaximo: 0,
    maisCaro: null,
    maisBarato: null
  };
  
  topMaisCaros: Sorvete[] = [];
  topMaisBaratos: Sorvete[] = [];
  
  private chartEstoque?: Chart;
  private chartPrecos?: Chart;

  constructor(private sorveteService: SorveteService) { }

  ngOnInit(): void {
    this.carregarDados();
  }

  ngAfterViewInit(): void {
    // Gráficos serão criados após carregar os dados
  }

  carregarDados(): void {
    this.carregando = true;
    
    this.sorveteService.listarTodos().subscribe({
      next: (data) => {
        this.sorvetes = data;
        this.calcularEstatisticas();
        this.carregando = false;
        
        // Aguardar um frame para garantir que os canvas existem
        setTimeout(() => {
          this.criarGraficos();
        }, 100);
      },
      error: (err) => {
        console.error('Erro ao carregar dados:', err);
        this.carregando = false;
      }
    });
  }

  calcularEstatisticas(): void {
    if (this.sorvetes.length === 0) {
      return;
    }

    // Total
    this.estatisticas.total = this.sorvetes.length;
    
    // Em estoque / Sem estoque
    this.estatisticas.emEstoque = this.sorvetes.filter(s => s.emEstoque).length;
    this.estatisticas.semEstoque = this.sorvetes.filter(s => !s.emEstoque).length;
    
    // Preços
    const precos = this.sorvetes.map(s => s.preco);
    this.estatisticas.precoMedio = precos.reduce((a, b) => a + b, 0) / precos.length;
    this.estatisticas.precoMinimo = Math.min(...precos);
    this.estatisticas.precoMaximo = Math.max(...precos);
    
    // Mais caro e mais barato
    this.estatisticas.maisCaro = this.sorvetes.reduce((prev, curr) => 
      prev.preco > curr.preco ? prev : curr
    );
    this.estatisticas.maisBarato = this.sorvetes.reduce((prev, curr) => 
      prev.preco < curr.preco ? prev : curr
    );
    
    // Top 5 mais caros
    this.topMaisCaros = [...this.sorvetes]
      .sort((a, b) => b.preco - a.preco)
      .slice(0, 5);
    
    // Top 5 mais baratos
    this.topMaisBaratos = [...this.sorvetes]
      .sort((a, b) => a.preco - b.preco)
      .slice(0, 5);
  }

  criarGraficos(): void {
    this.criarGraficoEstoque();
    this.criarGraficoPrecos();
  }

  criarGraficoEstoque(): void {
    if (!this.graficoEstoqueRef) return;

    const ctx = this.graficoEstoqueRef.nativeElement.getContext('2d');
    if (!ctx) return;

    // Destruir gráfico anterior se existir
    if (this.chartEstoque) {
      this.chartEstoque.destroy();
    }

    const config: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: ['Em Estoque', 'Sem Estoque'],
        datasets: [{
          data: [this.estatisticas.emEstoque, this.estatisticas.semEstoque],
          backgroundColor: [
            'rgba(102, 126, 234, 0.8)',
            'rgba(255, 99, 132, 0.8)'
          ],
          borderColor: [
            'rgba(102, 126, 234, 1)',
            'rgba(255, 99, 132, 1)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              font: {
                size: 14
              }
            }
          },
          title: {
            display: true,
            text: 'Distribuição de Estoque',
            font: {
              size: 16,
              weight: 'bold'
            },
            padding: 20
          }
        }
      }
    };

    this.chartEstoque = new Chart(ctx, config);
  }

  criarGraficoPrecos(): void {
    if (!this.graficoPrecosRef) return;

    const ctx = this.graficoPrecosRef.nativeElement.getContext('2d');
    if (!ctx) return;

    // Destruir gráfico anterior se existir
    if (this.chartPrecos) {
      this.chartPrecos.destroy();
    }

    // Pegar top 10 sorvetes
    const top10 = [...this.sorvetes]
      .sort((a, b) => b.preco - a.preco)
      .slice(0, 10);

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: top10.map(s => s.sabor),
        datasets: [{
          label: 'Preço (R$)',
          data: top10.map(s => s.preco),
          backgroundColor: 'rgba(102, 126, 234, 0.6)',
          borderColor: 'rgba(102, 126, 234, 1)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          title: {
            display: true,
            text: 'Top 10 Sorvetes Mais Caros',
            font: {
              size: 16,
              weight: 'bold'
            },
            padding: 20
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return 'R$ ' + Number(value).toFixed(2); 
              }
            }
          }
        }
      }
    };

    this.chartPrecos = new Chart(ctx, config);
  }

  ngOnDestroy(): void {
    // Limpar gráficos ao destruir componente
    if (this.chartEstoque) {
      this.chartEstoque.destroy();
    }
    if (this.chartPrecos) {
      this.chartPrecos.destroy();
    }
  }
}