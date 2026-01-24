import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface Response<T> {
  data: T;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T>>
{
  private readonly logger = new Logger(TransformInterceptor.name);

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => {
        // Si data es null o undefined, retornar estructura vacía
        if (data === null || data === undefined) {
          this.logger.warn('Response data is null or undefined');
          return { data: null };
        }
        return { data };
      }),
      catchError((error) => {
        this.logger.error('Error in TransformInterceptor:', error);
        // Re-lanzar el error para que el ExceptionFilter lo maneje
        return throwError(() => error);
      }),
    );
  }
}
