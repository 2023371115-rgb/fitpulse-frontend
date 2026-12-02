import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../environments/environment';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!req.url.startsWith(environment.apiUrl)) return next.handle(req);
    // Desfase horario en minutos (-360 en Ciudad de México), como lo manda la app móvil:
    // así la API calcula "hoy" y "esta semana" con el día local en la web y en el teléfono.
    const headers: Record<string, string> = { 'X-Timezone-Offset': String(-new Date().getTimezoneOffset()) };
    const token = this.auth.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return next.handle(req.clone({ setHeaders: headers }));
  }
}
