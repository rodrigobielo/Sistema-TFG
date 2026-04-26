import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../servicios/auth.service';

@Injectable({
    providedIn: 'root'
})
export class AuthGuard {
    constructor(
        private authService: AuthService,
        private router: Router
    ) {}

    canActivate(): boolean {
        if (this.authService.isAuthenticated()) {
            return true;
        } else {
            this.router.navigate(['/login']);
            return false;
        }
    }
}

// Guard para verificar roles específicos
@Injectable({
    providedIn: 'root'
})
export class RoleGuard {
    constructor(
        private authService: AuthService,
        private router: Router
    ) {}

    canActivate(expectedRole: string): boolean {
        if (this.authService.isAuthenticated() && this.authService.hasRole(expectedRole)) {
            return true;
        } else {
            this.router.navigate(['/unauthorized']);
            return false;
        }
    }
}