import loginViewTemplate from '../views/login-view';
import registerViewTemplate from '../views/register-view';
import { loginUser, registerUser } from '../models/story-model';
import { saveSession } from '../utils';
import { staggerRise, riseIn } from '../utils/motion';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default class AuthPresenter {
  #mode = 'login';

  constructor(mode) {
    this.#mode = mode;
  }

  render() {
    return this.#mode === 'login' ? loginViewTemplate() : registerViewTemplate();
  }

  async afterRender() {
    const form = document.querySelector(this.#mode === 'login' ? '#login-form' : '#register-form');
    const status = document.querySelector(this.#mode === 'login' ? '#login-status' : '#register-status');
    const submitButton = form.querySelector('button[type="submit"]');

    staggerRise(document.querySelectorAll('.page-heading > *, .auth-form .field, .auth-form .btn, .auth-alt'));

    const announce = (text) => {
      status.textContent = text;
      riseIn(status);
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      this.#clearErrors(form);
      announce('');

      const values = Object.fromEntries(new FormData(form));
      const errors = this.#validate(values);

      if (Object.keys(errors).length > 0) {
        this.#showErrors(form, errors);
        announce('Periksa kembali isian formulir kamu.');
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = this.#mode === 'login' ? 'Memproses...' : 'Mendaftar...';

      try {
        const result =
          this.#mode === 'login'
            ? await loginUser({ email: values.email, password: values.password })
            : await registerUser({ name: values.name, email: values.email, password: values.password });

        if (result.ok) {
          if (this.#mode === 'login') {
            saveSession({ token: result.loginResult.token, name: result.loginResult.name });
            announce('Berhasil masuk. Mengalihkan...');
            location.hash = '#/';
          } else {
            announce('Akun berhasil dibuat. Silakan masuk.');
            setTimeout(() => {
              location.hash = '#/login';
            }, 1200);
          }
        } else {
          announce(result.message || 'Terjadi kesalahan. Silakan coba lagi.');
        }
      } catch {
        announce('Tidak dapat terhubung ke server. Silakan coba lagi.');
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = this.#mode === 'login' ? 'Masuk' : 'Daftar';
      }
    });
  }

  #validate({ name, email, password }) {
    const errors = {};
    if (this.#mode === 'register' && !name?.trim()) {
      errors.name = 'Nama wajib diisi.';
    }
    if (!email?.trim()) {
      errors.email = 'Email wajib diisi.';
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Format email tidak valid.';
    }
    if (!password) {
      errors.password = 'Kata sandi wajib diisi.';
    } else if (password.length < 8) {
      errors.password = 'Kata sandi minimal 8 karakter.';
    }
    return errors;
  }

  #showErrors(form, errors) {
    Object.entries(errors).forEach(([field, message]) => {
      const errorElement = form.querySelector(`#${this.#mode}-${field}-error`);
      if (errorElement) {
        errorElement.textContent = message;
        errorElement.setAttribute('role', 'alert');
      }
    });
  }

  #clearErrors(form) {
    form.querySelectorAll('.field-error').forEach((element) => {
      element.textContent = '';
      element.removeAttribute('role');
    });
  }
}
