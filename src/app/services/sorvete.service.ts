import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Sorvete } from '../models/sorvete.model';

@Injectable({
  providedIn: 'root'
})
export class SorveteService {
  
  private apiUrl = 'http://18.217.122.182:8080/api/sorvetes';

  constructor(private http: HttpClient) { }

  listarTodos(): Observable<Sorvete[]> {
    return this.http.get<Sorvete[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<Sorvete> {
    return this.http.get<Sorvete>(`${this.apiUrl}/${id}`);
  }

  criar(sorvete: Sorvete): Observable<Sorvete> {
    return this.http.post<Sorvete>(this.apiUrl, sorvete);
  }

  atualizar(id: number, sorvete: Sorvete): Observable<Sorvete> {
    return this.http.put<Sorvete>(`${this.apiUrl}/${id}`, sorvete);
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);

  }

    buscarPorSabor(sabor: string): Observable<Sorvete[]> {
    return this.http.get<Sorvete[]>(`${this.apiUrl}/sabor/${sabor}`);
  }

  buscarPorEstoque(emEstoque: boolean): Observable<Sorvete[]> {
    return this.http.get<Sorvete[]>(`${this.apiUrl}/estoque/${emEstoque}`);
  }

  buscarPorPreco(min: number, max: number): Observable<Sorvete[]> {
    return this.http.get<Sorvete[]>(`${this.apiUrl}/preco?min=${min}&max=${max}`);
  }
}