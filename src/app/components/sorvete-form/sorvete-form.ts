import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Sorvete } from '../../models/sorvete.model';
import { SorveteService } from '../../services/sorvete.service';

@Component({
  selector: 'app-sorvete-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sorvete-form.html',
  styleUrl: './sorvete-form.css'
})
export class SorveteFormComponent implements OnInit {
  
  @Input() sorveteParaEditar?: Sorvete;
  @Output() formularioFechado = new EventEmitter<void>();
  @Output() sorveteSalvo = new EventEmitter<void>();
  
  sorvete: Sorvete = {
    sabor: '',
    preco: 0,
    descricao: '',
    emEstoque: true
  };
  
  enviando: boolean = false;
  erro: string = '';
  modoEdicao: boolean = false;

  // ← ADICIONAR propriedades de upload:
  imagemSelecionada: File | null = null;
  previewUrl: string | null = null;
  uploadandoImagem: boolean = false;

  constructor(private sorveteService: SorveteService) { }

  ngOnInit(): void {
    if (this.sorveteParaEditar) {
      this.sorvete = { ...this.sorveteParaEditar };
      this.modoEdicao = true;
      
      // Se já tem imagem, mostrar preview
      if (this.sorvete.imagemUrl) {
        this.previewUrl = this.sorvete.imagemUrl;
      }
    }
  }

  // ← ADICIONAR método para selecionar imagem:
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validar tipo
      if (!file.type.startsWith('image/')) {
        this.erro = 'Por favor, selecione apenas imagens!';
        return;
      }

      // Validar tamanho (máx 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.erro = 'Imagem muito grande! Máximo 5MB.';
        return;
      }

      this.imagemSelecionada = file;
      this.erro = '';

      // Criar preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // ← ADICIONAR método para remover imagem:
  removerImagem(): void {
    this.imagemSelecionada = null;
    this.previewUrl = null;
    this.sorvete.imagemUrl = undefined;
  }

  salvar(): void {
    if (!this.validarFormulario()) {
      return;
    }

    this.enviando = true;
    this.erro = '';

    // Se tem imagem selecionada, fazer upload primeiro
    if (this.imagemSelecionada) {
      this.uploadandoImagem = true;
      
      this.sorveteService.uploadImagem(this.imagemSelecionada).subscribe({
        next: (response) => {
          this.uploadandoImagem = false;
          this.sorvete.imagemUrl = response.url;
          this.salvarSorvete();
        },
        error: (err) => {
          this.uploadandoImagem = false;
          this.enviando = false;
          this.erro = 'Erro ao fazer upload da imagem!';
          console.error('Erro upload:', err);
        }
      });
    } else {
      // Sem imagem, salvar direto
      this.salvarSorvete();
    }
  }

  // ← ADICIONAR método auxiliar para salvar:
  private salvarSorvete(): void {
    if (this.modoEdicao && this.sorvete.id) {
      this.sorveteService.atualizar(this.sorvete.id, this.sorvete).subscribe({
        next: () => {
          this.enviando = false;
          alert('✅ Sorvete atualizado com sucesso!');
          this.sorveteSalvo.emit();
          this.fechar();
        },
        error: (err) => {
          this.enviando = false;
          this.erro = 'Erro ao atualizar sorvete!';
          console.error('Erro:', err);
        }
      });
    } else {
      this.sorveteService.criar(this.sorvete).subscribe({
        next: () => {
          this.enviando = false;
          alert('✅ Sorvete criado com sucesso!');
          this.sorveteSalvo.emit();
          this.fechar();
        },
        error: (err) => {
          this.enviando = false;
          this.erro = 'Erro ao criar sorvete!';
          console.error('Erro:', err);
        }
      });
    }
  }

  validarFormulario(): boolean {
    if (!this.sorvete.sabor || this.sorvete.sabor.trim() === '') {
      this.erro = 'Sabor é obrigatório!';
      return false;
    }

    if (this.sorvete.preco <= 0) {
      this.erro = 'Preço deve ser maior que zero!';
      return false;
    }

    if (!this.sorvete.descricao || this.sorvete.descricao.trim() === '') {
      this.erro = 'Descrição é obrigatória!';
      return false;
    }

    return true;
  }

  fechar(): void {
    this.formularioFechado.emit();
  }
}