import L from 'leaflet';
import addStoryViewTemplate from '../views/add-story-view';
import { addStory } from '../models/story-model';
import { queueStory } from '../models/database';
import { getAccessToken } from '../utils';
import CONFIG from '../config';
import { createStoryMap } from '../utils/map-utils';
import { getServiceWorkerRegistration } from '../utils/pwa';
import { staggerRise, riseIn, popIn } from '../utils/motion';

export default class AddStoryPresenter {
  #map = null;
  #locationMarker = null;
  #selectedPhoto = null;
  #selectedLocation = null;
  #cameraStream = null;
  #cameraNavGuardBound = false;

  render() {
    return addStoryViewTemplate();
  }

  async afterRender() {
    this.#selectedPhoto = null;
    this.#selectedLocation = null;

    this.#setupMap();
    this.#bindPhotoInput();
    this.#bindCamera();
    this.#bindSubmit();

    staggerRise(document.querySelectorAll('#add-story-form .field'));
  }

  #setupMap() {
    const mapElement = document.querySelector('#add-story-map');
    if (!mapElement) return;

    this.#map = createStoryMap(mapElement);

    // Kriteria: latitude/longitude dipilih melalui event klik di peta digital.
    this.#map.on('click', (event) => {
      const { lat, lng } = event.latlng;
      this.#selectedLocation = { lat, lon: lng };

      if (this.#locationMarker) {
        this.#locationMarker.setLatLng([lat, lng]);
      } else {
        this.#locationMarker = L.marker([lat, lng]).addTo(this.#map);
      }

      document.querySelector('#story-lat').value = lat.toFixed(5);
      document.querySelector('#story-lon').value = lng.toFixed(5);
      document.querySelector('#location-status').textContent =
        `Lokasi dipilih: ${lat.toFixed(5)}, ${lng.toFixed(5)}. Klik peta lagi untuk memindahkan.`;
    });
  }

  #bindPhotoInput() {
    const photoInput = document.querySelector('#story-photo');
    const photoError = document.querySelector('#story-photo-error');

    photoInput.addEventListener('change', () => {
      photoError.textContent = '';
      const [file] = photoInput.files;
      if (!file) {
        this.#setPhoto(null);
        return;
      }
      const error = this.#validatePhoto(file);
      if (error) {
        photoError.textContent = error;
        photoError.setAttribute('role', 'alert');
        photoInput.value = '';
        this.#setPhoto(null);
        return;
      }
      this.#setPhoto(file);
    });
  }

  #validatePhoto(file) {
    if (!file.type.startsWith('image/')) {
      return 'File harus berupa gambar (JPG/PNG).';
    }
    if (file.size > CONFIG.MAX_PHOTO_SIZE) {
      return 'Ukuran foto maksimal 1 MB.';
    }
    return null;
  }

  #setPhoto(file) {
    this.#selectedPhoto = file;
    const preview = document.querySelector('#photo-preview');
    const previewImage = document.querySelector('#photo-preview-image');
    const fileInput = document.querySelector('#story-photo');

    if (file) {
      previewImage.src = URL.createObjectURL(file);
      preview.hidden = false;
      fileInput.setAttribute('aria-label', `Foto terpilih: ${file.name}`);
    } else {
      previewImage.removeAttribute('src');
      preview.hidden = true;
      fileInput.removeAttribute('aria-label');
    }
  }

  #bindCamera() {
    const dialog = document.querySelector('#camera-dialog');
    const openButton = document.querySelector('#open-camera-button');
    const closeButton = document.querySelector('#close-camera-button');
    const captureButton = document.querySelector('#capture-photo-button');
    const video = document.querySelector('#camera-video');
    const cameraError = document.querySelector('#camera-error');
    const photoError = document.querySelector('#story-photo-error');

    const stopCamera = () => {
      this.#cameraStream?.getTracks().forEach((track) => track.stop());
      this.#cameraStream = null;
      video.srcObject = null;
      captureButton.disabled = true;
    };

    openButton.addEventListener('click', async () => {
      cameraError.textContent = '';
      captureButton.disabled = true;
      dialog.showModal();
      popIn(dialog);

      try {
        // Media stream dari kamera pengguna.
        this.#cameraStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        video.srcObject = this.#cameraStream;
        captureButton.disabled = false;
      } catch (error) {
        cameraError.textContent =
          error.name === 'NotAllowedError'
            ? 'Izin kamera ditolak. Izinkan akses kamera atau pilih file gambar.'
            : error.name === 'NotFoundError'
              ? 'Kamera tidak ditemukan di perangkat ini.'
              : 'Tidak dapat mengakses kamera. Silakan pilih file gambar.';
        stopCamera();
      }
    });

    captureButton.addEventListener('click', () => {
      if (!this.#cameraStream || !video.videoWidth) return;

      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 1080 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          const file = new File([blob], 'kamera.jpg', { type: 'image/jpeg' });
          const error = this.#validatePhoto(file);
          if (error) {
            photoError.textContent = error;
            photoError.setAttribute('role', 'alert');
          } else {
            photoError.textContent = '';
            this.#setPhoto(file);
            document.querySelector('#story-photo').value = '';
          }
          dialog.close();
        },
        'image/jpeg',
        0.75
      );
    });

    closeButton.addEventListener('click', () => dialog.close());

    // Media stream ditutup ketika tidak digunakan lagi.
    dialog.addEventListener('close', stopCamera);
    if (!this.#cameraNavGuardBound) {
      this.#cameraNavGuardBound = true;
      window.addEventListener('hashchange', stopCamera);
    }
  }

  #bindSubmit() {
    const form = document.querySelector('#add-story-form');
    const submitButton = document.querySelector('#submit-story-button');
    const submitStatus = document.querySelector('#submit-status');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      submitStatus.textContent = '';
      this.#clearFieldErrors();

      const announce = (text) => {
        submitStatus.textContent = text;
        riseIn(submitStatus);
      };

      const description = form.elements.description.value.trim();
      const errors = {};

      if (description.length < 5) {
        errors.description = 'Deskripsi minimal 5 karakter.';
      }
      if (!this.#selectedPhoto) {
        errors.photo = 'Foto wajib diunggah atau diambil dari kamera.';
      }
      if (!this.#selectedLocation) {
        errors.location = 'Pilih lokasi dengan mengklik peta.';
      }

      if (Object.keys(errors).length > 0) {
        this.#showFieldErrors(errors);
        announce('Periksa kembali isian formulir kamu.');
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = 'Mengirim...';

      try {
        const result = await addStory({
          token: getAccessToken(),
          description,
          photo: this.#selectedPhoto,
          lat: this.#selectedLocation.lat,
          lon: this.#selectedLocation.lon,
        });

        if (result.ok) {
          announce('Cerita berhasil ditambahkan! Mengalihkan ke beranda...');
          this.#resetForm(form);
          setTimeout(() => {
            location.hash = '#/';
          }, 1200);
        } else if (!navigator.onLine || result.status === 0) {
          await this.#queueOfflineStory({ description, form, announce });
        } else {
          announce(result.message || 'Gagal mengirim cerita. Silakan coba lagi.');
        }
      } catch {
        await this.#queueOfflineStory({ description, form, announce });
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Kirim Cerita';
      }
    });
  }

  async #queueOfflineStory({ description, form, announce }) {
    await queueStory({
      description,
      photo: this.#selectedPhoto,
      lat: this.#selectedLocation.lat,
      lon: this.#selectedLocation.lon,
      token: getAccessToken(),
    });
    const registration = await getServiceWorkerRegistration();
    registration?.sync?.register('storyshare-upload').catch(() => {});
    announce('Koneksi belum tersedia. Cerita disimpan di perangkat dan akan dikirim saat online.');
    this.#resetForm(form);
  }

  #resetForm(form) {
    form.reset();
    this.#setPhoto(null);
    this.#selectedPhoto = null;
    this.#selectedLocation = null;
    this.#locationMarker?.remove();
    this.#locationMarker = null;
    document.querySelector('#location-status').textContent = 'Belum ada lokasi dipilih.';
  }

  #showFieldErrors(errors) {
    if (errors.description) {
      const element = document.querySelector('#story-description-error');
      element.textContent = errors.description;
      element.setAttribute('role', 'alert');
    }
    if (errors.photo) {
      const element = document.querySelector('#story-photo-error');
      element.textContent = errors.photo;
      element.setAttribute('role', 'alert');
    }
    if (errors.location) {
      const element = document.querySelector('#story-lat-error');
      element.textContent = errors.location;
      element.setAttribute('role', 'alert');
    }
  }

  #clearFieldErrors() {
    document.querySelectorAll('#add-story-form .field-error').forEach((element) => {
      element.textContent = '';
      element.removeAttribute('role');
    });
  }
}
