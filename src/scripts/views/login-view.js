export default function loginViewTemplate() {
  return `
    <section class="auth-page">
      <div class="auth-shell">
        <aside class="auth-visual" aria-hidden="true">
          <div class="auth-visual-pin"></div>
          <div class="auth-visual-copy">
            <p>StoryShare PWA</p>
            <strong>Temukan lagi cerita yang ingin kamu simpan.</strong>
          </div>
        </aside>

        <div class="auth-pane">
          <p class="page-eyebrow">Selamat datang kembali</p>
          <h1 class="page-title">Masuk</h1>
          <p class="page-subtitle">Lanjutkan dari cerita yang terakhir kamu baca.</p>

          <form id="login-form" class="auth-form" novalidate>
            <div class="field">
              <label for="login-email">Email</label>
              <input type="email" id="login-email" name="email" autocomplete="email" required placeholder="nama@contoh.com" />
              <p class="field-error" id="login-email-error"></p>
            </div>

            <div class="field">
              <label for="login-password">Kata sandi</label>
              <input type="password" id="login-password" name="password" autocomplete="current-password" required minlength="8" placeholder="Minimal 8 karakter" />
              <p class="field-error" id="login-password-error"></p>
            </div>

            <p id="login-status" class="form-status" role="status" aria-live="polite"></p>
            <button type="submit" id="login-submit" class="btn btn-primary">Masuk</button>
          </form>

          <p class="auth-alt">Belum punya akun? <a href="#/register">Daftar di sini</a></p>
        </div>
      </div>
    </section>
  `;
}
