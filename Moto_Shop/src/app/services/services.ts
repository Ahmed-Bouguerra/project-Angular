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
        console.log('🔍 [REGISTER] Tentative d\'inscription avec:', userData);
        const existingUsers = this.getUsersFromStorage();
        console.log('🔍 [REGISTER] Utilisateurs existants:', existingUsers);
        
        const userExists = existingUsers.some((user: User) => 
          user.email === userData.email
        );
        
        if (userExists) {
          console.log('❌ [REGISTER] Email déjà utilisé:', userData.email);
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
        
        console.log('✅ [REGISTER] Utilisateur enregistré avec succès:', newUser);
        resolve(true);
      }, 1000);
    });
  }

  // Méthode de connexion AVEC LOGS DÉTAILLÉS
  login(email: string, password: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      console.log('🔍 [LOGIN] Tentative de connexion avec:', { email, password });
      
      setTimeout(() => {
        const users = this.getUsersFromStorage();
        console.log('🔍 [LOGIN] Tous les utilisateurs dans localStorage:', users);
        console.log('🔍 [LOGIN] Recherche utilisateur avec email:', email);
        
        const user = users.find((u: User) => {
          console.log(`🔍 [LOGIN] Comparaison: ${u.email} === ${email} && ${u.password} === ${password}`);
          return u.email === email && u.password === password;
        });
        
        if (user) {
          console.log('✅ [LOGIN] Utilisateur trouvé:', user);
          this.currentUser = user;
          this.loggedIn = true;
          this.saveAuthState();
          
          console.log('✅ [LOGIN] Connexion réussie, état sauvegardé');
          resolve(true);
        } else {
          console.log('❌ [LOGIN] Utilisateur NON trouvé');
          console.log('❌ [LOGIN] Raison possible: email incorrect OU mot de passe incorrect');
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

  // Méthode pour débogage
  printDebugInfo(): void {
    console.log('=== DEBUG AuthService ===');
    console.log('loggedIn:', this.loggedIn);
    console.log('currentUser:', this.currentUser);
    console.log('localStorage isLoggedIn:', localStorage.getItem('isLoggedIn'));
    console.log('localStorage currentUser:', localStorage.getItem('currentUser'));
    console.log('localStorage users:', localStorage.getItem('users'));
    console.log('=== FIN DEBUG ===');
  }

  // Méthodes privées pour la gestion du localStorage
  private saveAuthState(): void {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    console.log('💾 [AUTH] État sauvegardé dans localStorage');
  }

  private clearAuthState(): void {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
  }

  private loadAuthState(): void {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userJson = localStorage.getItem('currentUser');
    
    console.log('🔍 [AUTH] Chargement état:', { isLoggedIn, userJson });
    
    if (isLoggedIn === 'true' && userJson) {
      this.loggedIn = true;
      this.currentUser = JSON.parse(userJson);
      console.log('✅ [AUTH] État chargé depuis localStorage');
    }
  }

  private getUsersFromStorage(): User[] {
    const usersJson = localStorage.getItem('users');
    const users = usersJson ? JSON.parse(usersJson) : [];
    console.log('🔍 [STORAGE] Utilisateurs récupérés:', users);
    return users;
  }

  private saveUsersToStorage(users: User[]): void {
    localStorage.setItem('users', JSON.stringify(users));
    console.log('💾 [STORAGE] Utilisateurs sauvegardés:', users);
  }

  // Initialiser au démarrage de l'application
  initialize(): void {
    console.log('🚀 [AUTH] Initialisation du service AuthService');
    this.loadAuthState();
    
    const users = this.getUsersFromStorage();
    if (users.length === 0) {
      console.log('🔧 [AUTH] Création de l\'utilisateur de test');
      const testUser: User = {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        password: '123456',
        createdAt: new Date().toISOString()
      };
      users.push(testUser);
      this.saveUsersToStorage(users);
      console.log('✅ [AUTH] Utilisateur de test créé:', testUser);
    }
    
    this.printDebugInfo();
  }
}