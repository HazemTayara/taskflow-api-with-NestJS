import {
    CallHandler,
    ExecutionContext,
    Injectable,
    Logger,
    NestInterceptor,
} from '@nestjs/common';
import { Observable, map, tap } from 'rxjs';
import { Request } from 'express';

export interface StandardResponse<T> {
    success: boolean;
    data: T;
    timestamp: string;
}

@Injectable()
export class ResponseInterceptor<T>
    implements NestInterceptor<T, StandardResponse<T>> {
    private readonly logger = new Logger(ResponseInterceptor.name);

    intercept(
        context: ExecutionContext,
        next: CallHandler<T>,
    ): Observable<StandardResponse<T>> {
        const request = context.switchToHttp().getRequest<Request>();
        const startedAt = Date.now();

        return next.handle().pipe(
            tap(() => {
                const durationMs = Date.now() - startedAt;
                this.logger.log(`${request.method} ${request.url} (+${durationMs}ms)`);
            }),
            map((data) => ({
                success: true,
                data,
                timestamp: new Date().toISOString(),
            })),
        );
    }
}