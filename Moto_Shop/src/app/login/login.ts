import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../services/services';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent implements OnInit {
  form: FormGroup;
  message = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder, 
    private auth: AuthService, 
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  ngOnInit() {
    // Si l'utilisateur est déjà connecté, rediriger vers la home
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message = 'Veuillez corriger les erreurs dans le formulaire';
      return;
    }

    this.isLoading = true;
    this.message = '';

    try {
      console.log('Tentative de connexion avec:', this.form.value.email);
      const result = await this.auth.login(this.form.value.email, this.form.value.password);
      console.log('Résultat login:', result);
      
      this.message = 'Connexion réussie ! Redirection en cours...';
      
      // Redirection après 1 seconde
      setTimeout(() => {
        this.router.navigate(['/']);
      }, 1000);
      
    } catch (err: any) {
      console.error('Erreur login:', err);
      this.message = err.message || 'Erreur de connexion';
    } finally {
      this.isLoading = false;
    }
  }
}