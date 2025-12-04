import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private loggedIn = false;
  private currentUser: User | null = null;

  constructor(private router: Router) { }

  // Méthode d'inscription
  register(userData: { username: string; email: string; password: string }): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const existingUsers = this.getUsersFromStorage();
        
        const userExists = existingUsers.some((user: User) => 
          user.email === userData.email
        );
        
        if (userExists) {
          reject(new Error('Cet email est déjà utilisé'));
          return;
        }
        
        const newUser: User = {
          id: Date.now(),
          username: userData.username,
          email: userData.email,
          password: userData.password,
          createdAt: new Date().toISOString()
        };
        
        existingUsers.push(newUser);
        this.saveUsersToStorage(existingUsers);
        
        this.currentUser = newUser;
        this.loggedIn = true;
        this.saveAuthState();
        
        console.log('Utilisateur enregistré avec succès:', newUser);
        resolve(true);
      }, 1000);
    });
  }

  // Méthode de connexion
  login(email: string, password: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = this.getUsersFromStorage();
        
        const user = users.find((u: User) => 
          u.email === email && u.password === password
        );
        
        if (user) {
          this.currentUser = user;
          this.loggedIn = true;
          this.saveAuthState();
          
          console.log('Connexion réussie:', user);
          resolve(true);
        } else {
          reject(new Error('Email ou mot de passe incorrect'));
        }
      }, 1000);
    });
  }

  logout(): void {
    this.loggedIn = false;
    this.currentUser = null;
    this.clearAuthState();
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this.loggedIn;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Méthodes privées pour la gestion du localStorage
  private saveAuthState(): void {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
  }

  private clearAuthState(): void {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
  }

  private loadAuthState(): void {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userJson = localStorage.getItem('currentUser');
    
    if (isLoggedIn === 'true' && userJson) {
      this.loggedIn = true;
      this.currentUser = JSON.parse(userJson);
    }
  }

  private getUsersFromStorage(): User[] {
    const usersJson = localStorage.getItem('users');
    return usersJson ? JSON.parse(usersJson) : [];
  }

  private saveUsersToStorage(users: User[]): void {
    localStorage.setItem('users', JSON.stringify(users));
  }

  // Initialiser au démarrage de l'application
  initialize(): void {
    this.loadAuthState();
    
    const users = this.getUsersFromStorage();
    if (users.length === 0) {
      const testUser: User = {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        password: '123456',
        createdAt: new Date().toISOString()
      };
      users.push(testUser);
      this.saveUsersToStorage(users);
    }
  }
}