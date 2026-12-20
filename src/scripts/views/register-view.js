export default function registerViewTemplate() {
  return `
    <section class="auth-page">
      <div class="auth-shell">
        <aside class="auth-visual" aria-hidden="true">
          <div class="auth-visual-pin"></div>
          <div class="auth-visual-copy">
            <p>StoryShare PWA</p>
            <strong>Mulai kumpulkan cerita dari tempat yang kamu kunjungi.</strong>
          </div>
        </aside>

        <div class="auth-pane auth-pane--register">
          <p class="page-eyebrow">Akun baru</p>
          <h1 class="page-title">Daftar</h1>
          <p class="page-subtitle">Butuh kurang dari satu menit. Janji.</p>

          <form id="register-form" class="auth-form auth-form--compact" novalidate>
            <div class="field">
              <label for="register-name">Nama</label>
              <input type="text" id="register-name" name="name" autocomplete="name" required placeholder="Nama kamu" />
              <p class="field-error" id="register-name-error"></p>
            </div>

            <div class="field">
              <label for="register-email">Email</label>
              <input type="email" id="register-email" name="email" autocomplete="email" required placeholder="nama@contoh.com" />
              <p class="field-error" id="register-email-error"></p>
            </div>

            <div class="field">
              <label for="register-password">Kata sandi</label>
              <input type="password" id="register-password" name="password" autocomplete="new-password" required minlength="8" placeholder="Minimal 8 karakter" />
              <p class="field-error" id="register-password-error"></p>
            </div>

            <p id="register-status" class="form-status" role="status" aria-live="polite"></p>
            <button type="submit" id="register-submit" class="btn btn-primary">Daftar</button>
          </form>

          <p class="auth-alt">Sudah punya akun? <a href="#/login">Masuk di sini</a></p>
        </div>
      </div>
    </section>
  `;
}
