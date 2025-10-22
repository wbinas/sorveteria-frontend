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

  constructor(private sorveteService: SorveteService) { }

  ngOnInit(): void {
    if (this.sorveteParaEditar) {
      this.sorvete = { ...this.sorveteParaEditar };
      this.modoEdicao = true;
    }
  }

  salvar(): void {
    if (!this.validarFormulario()) {
      return;
    }

    this.enviando = true;
    this.erro = '';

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