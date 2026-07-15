<template>
  <div class="admin" :class="{ dark: isDark }">

    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
      <h1>{{ t.admin.title }}</h1>
      <button @click="createTestData" style="background: #af52de; font-size: 13px; padding: 8px 14px; display: inline-flex; align-items: center; gap: 6px;">
        <Icon name="new" :size="15" /> Test Ma'lumotlarini Yaratish
      </button>
    </div>

    <!-- HONALAR (TAB) NAVIGATSIYASI -->
    <div class="tab-nav">
      <button
        v-for="tab in mainTabs" :key="tab.key"
        class="tab-btn"
        :class="{ 'is-active': tab.key === selectedMainTab }"
        @click="selectedMainTab = tab.key"
      >
        <span class="tab-btn__icon"><Icon :name="tab.icon" :size="16" /></span>
        <span class="tab-btn__label">{{ tab.label }}</span>
        <span v-if="tab.badge" class="tab-btn__badge">{{ tab.badge }}</span>
      </button>
    </div>

    <!-- ============ 1) MIJOZLAR ============ -->
    <section v-show="selectedMainTab === 'clients'" class="tab-section">
      <div class="card">
        <h2>Mijozlar</h2>
        <p class="section-hint">Foydalanuvchi "Klinika bilan bog'lanish" tugmasini bosgandan keyin shu yerda paydo bo'ladi. Telefon raqamini bosing — qo'ng'iroq boshlanadi.</p>

        <div v-for="req in clientRequests" :key="req.id" class="request">
          <h3>{{ req.userName }}</h3>
          <p>{{ req.userEmail }}</p>
          <p v-if="req.userPhone">
            <Icon name="phone" :size="14" class="inline-icon" />
            <a href="javascript:void(0)" class="client-phone" @click="callClient(req.userPhone)">{{ req.userPhone }}</a>
          </p>
          <p>Klinika: <strong>{{ req.clinicName || "—" }}</strong></p>
          <p class="request-date"><Icon name="clock" :size="13" class="inline-icon" /> {{ formatRequestDate(req.requestedAt) }}</p>
        </div>
        <p v-if="clientRequests.length === 0" class="empty-note">Hozircha so'rovlar yo'q</p>
      </div>
    </section>

    <!-- ============ 2) QABULLAR (shifokorga yozilish so'rovlari) ============ -->
    <section v-show="selectedMainTab === 'bookings'" class="tab-section">
      <div class="card">
        <h2>Shifokorga yozilish so'rovlari</h2>
        <p class="section-hint">Foydalanuvchi biror shifokor sahifasida "Qabulga yozilish" tugmasini bosgandan keyin shu yerda paydo bo'ladi. Telefon raqamini bosing — qo'ng'iroq boshlanadi.</p>

        <div v-for="req in bookingRequests" :key="req.id" class="request">
          <h3>{{ req.userName || "—" }}</h3>
          <p>{{ req.userEmail }}</p>
          <p v-if="req.userPhone">
            <Icon name="phone" :size="14" class="inline-icon" />
            <a href="javascript:void(0)" class="client-phone" @click="callClient(req.userPhone)">{{ req.userPhone }}</a>
          </p>
          <p>
            Shifokor: <strong>{{ req.doctorName || "—" }}</strong>
            <span v-if="req.doctorSpeciality"> ({{ req.doctorSpeciality }})</span>
          </p>
          <p v-if="req.clinicName">Klinika: <strong>{{ req.clinicName }}</strong></p>
          <p class="request-date"><Icon name="clock" :size="13" class="inline-icon" /> {{ formatRequestDate(req.requestedAt) }}</p>
        </div>
        <p v-if="bookingRequests.length === 0" class="empty-note">Hozircha so'rovlar yo'q</p>
      </div>
    </section>

    <!-- ============ JURNALLAR (appointments) ============ -->
    <section v-show="selectedMainTab === 'journals'" class="tab-section">
      <div class="card">
        <h2>Jurnallar — Kundalik qabul</h2>
        <p class="section-hint">Tanlangan kundagi barcha so'rovlar va ularni tasdiqlash/band qilish.</p>

        <div style="margin-bottom:12px; display:flex; gap:8px; align-items:center;">
          <label>Sana:</label>
          <input type="date" v-model="journalsDate" />
          <button class="primary-btn" @click="loadAppointments">Yuklash</button>
        </div>

        <div v-if="appointmentsForDate().length">
          <div v-for="a in appointmentsForDate()" :key="a.id" class="request">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <h3>{{ a.userName }}</h3>
                <p style="margin:4px 0; display:flex; align-items:center; gap:6px;"><Icon name="phone" :size="14" /> {{ a.userPhone }} — {{ a.notes }}</p>
                <p>⏱ {{ a.appointmentDate }} {{ a.appointmentTime }} — {{ a.doctorName || a.clinicName }}</p>
              </div>
              <div style="display:flex; gap:8px;">
                <button class="approve" @click="confirmAppointment(a.id)">Tasdiqlash</button>
                <button class="delete" @click="markAppointmentBusy(a.id)">Band qildim</button>
              </div>
            </div>
            <p v-if="a.status === 'confirmed'" style="color:#248a3d; display:flex; align-items:center; gap:6px;"><Icon name="check-circle" :size="14" /> Tasdiqlangan</p>
            <p v-if="a.status === 'busy'" style="color:#ff3b30; display:flex; align-items:center; gap:6px;"><Icon name="x-circle" :size="14" /> Band</p>
          </div>
        </div>
        <p v-else class="empty-note">Tanlangan kunda so'rovlar yo'q</p>
      </div>
    </section>

    <!-- ============ 3) YANGI SO'ROVLAR ============ -->
    <section v-show="selectedMainTab === 'requests'" class="tab-section">
      <div class="card">
        <h2>{{ t.admin.requestsTitle }}</h2>

        <div v-for="user in pendingUsers" :key="user.id" class="request">
          <h3>{{ user.name }}</h3>
          <p>{{ user.email }}</p>
          <span>{{ user.role }}</span>

          <div class="actions">
            <button class="approve" @click="approveUser(user.id)">{{ t.admin.approveBtn }}</button>
            <button class="delete"  @click="rejectUser(user.id)">{{ t.admin.rejectBtn }}</button>
          </div>
        </div>
        <p v-if="pendingUsers.length === 0" class="empty-note">Hozircha yangi so'rovlar yo'q</p>
      </div>
    </section>

    <!-- ============ 3.1) XABARLAR (MESSAGES) ============ -->
    <section v-show="selectedMainTab === 'messages'" class="tab-section">
      <div class="card">
        <h2><Icon name="chat" :size="18" class="inline-icon" /> Xabarlar</h2>
        <p class="section-hint">Foydalanuvchilar tomonidan yuborilgan xabarlar. Admin javob berishingiz yoki o'chirishingiz mumkin.</p>

        <div v-for="msg in messages" :key="msg.id" class="request message-item">
          <div class="message-header">
            <h3>{{ msg.userName || "Noma'lum foydalanuvchi" }}</h3>
            <span class="message-time"><Icon name="clock" :size="12" class="inline-icon" /> {{ formatRequestDate(msg.sentAt) }}</span>
          </div>
          <p class="message-from"><Icon name="user" :size="13" class="inline-icon" /> {{ msg.userEmail || msg.recipientId }}</p>
          <div class="message-content">
            {{ msg.text }}
          </div>

          <div v-if="msg.isFromAdmin" class="admin-badge"><Icon name="check-circle" :size="14" class="inline-icon" /> Admin tomonidan javob berilgan</div>

          <div class="actions">
            <button class="delete" @click="deleteMessage(msg.id)">O'chirish</button>
          </div>
        </div>
        <p v-if="messages.length === 0" class="empty-note">Hozircha xabarlar yo'q</p>
      </div>
    </section>

    <!-- ============ 3.2) REYTINGLAR (RATINGS) ============ -->
    <section v-show="selectedMainTab === 'ratings'" class="tab-section">
      <div class="card">
        <h2><Icon name="star" :size="18" class="inline-icon" /> Reytinglar va Sharhlar</h2>
        <p class="section-hint">Foydalanuvchilar tomonidan shifokorlar va klinikalar uchun yuboraylgan reytinglar va sharhlar. Admin tasdiqlashi yoki rad etishi mumkin.</p>

        <div class="rating-filter-tabs">
          <button
            v-for="opt in [
              { key: 'all', label: 'Hammasi' },
              { key: 'doctor', label: 'Shifokorlarga' },
              { key: 'clinic', label: 'Klinikalar' }
            ]"
            :key="opt.key"
            class="highlight-tab-btn"
            :class="{ 'is-active': opt.key === ratingFilterType }"
            @click="ratingFilterType = opt.key"
          >{{ opt.label }}</button>
        </div>

        <div v-for="rating in filteredRatings" :key="rating.id" class="request rating-item">
          <div class="rating-header">
            <h3>{{ rating.targetName || "Noma'lum" }}</h3>
            <div class="stars">
              <Icon v-for="n in 5" :key="n" name="star" :size="16" class="star" :class="{ filled: n <= rating.stars }" />
            </div>
          </div>
          <p class="rating-from"><Icon name="user" :size="13" class="inline-icon" /> {{ rating.userName }} ({{ rating.userEmail }})</p>
          <p class="rating-type" v-if="rating.ratingType">
            {{ rating.ratingType === 'doctor' ? 'Shifokorga' : 'Klinikaga' }}
          </p>
          <div class="rating-content">
            {{ rating.review || "Reyting izohisiz" }}
          </div>

          <div v-if="!rating.approved" class="pending-badge"><Icon name="clock" :size="14" class="inline-icon" /> Tasdiqlash kutilmoqda</div>
          <div v-else class="approved-badge"><Icon name="check-circle" :size="14" class="inline-icon" /> Tasdiqlangan</div>

          <div class="actions">
            <button v-if="!rating.approved" class="approve" @click="ApproveRating(rating.id)">Tasdiqlash</button>
            <button class="delete" @click="rejectRating(rating.id)">{{ rating.approved ? "O'chirish" : "Rad etish" }}</button>
          </div>
        </div>
        <p v-if="filteredRatings.length === 0" class="empty-note">Hozircha reytinglar yo'q</p>
      </div>
    </section>

    <!-- ============ 3.3) IZOHLAR (COMMENTS) ============ -->
    <section v-show="selectedMainTab === 'comments'" class="tab-section">
      <div class="card">
        <h2><Icon name="thought" :size="18" class="inline-icon" /> Izohlar</h2>
        <p class="section-hint">Foydalanuvchilar tomonidan turli joylardan yuborylgan izohlar. Admin tasdiqlashi yoki o'chirishi mumkin.</p>

        <div class="comment-filter-tabs">
          <button
            v-for="opt in [
              { key: 'all', label: 'Hammasi' },
              { key: 'pending', label: 'Kutilmoqda' },
              { key: 'approved', label: 'Tasdiqlangan' }
            ]"
            :key="opt.key"
            class="highlight-tab-btn"
            :class="{ 'is-active': opt.key === commentFilterType }"
            @click="commentFilterType = opt.key"
          >{{ opt.label }}</button>
        </div>

        <div v-for="comment in comments.filter(c => 
          commentFilterType === 'all' || 
          (commentFilterType === 'pending' && !c.approved) ||
          (commentFilterType === 'approved' && c.approved)
        )" :key="comment.id" class="request comment-item">
          <div class="comment-header">
            <h3>{{ comment.userName }}</h3>
            <span class="comment-time"><Icon name="clock" :size="12" class="inline-icon" /> {{ formatRequestDate(comment.createdAt) }}</span>
          </div>
          <p class="comment-from">{{ comment.userEmail }}</p>
          <p v-if="comment.page" class="comment-page"><Icon name="book" :size="13" class="inline-icon" /> Sahifa: <strong>{{ comment.page }}</strong></p>
          <div class="comment-content">
            {{ comment.text }}
          </div>

          <div v-if="!comment.approved" class="pending-badge"><Icon name="clock" :size="14" class="inline-icon" /> Tasdiqlash kutilmoqda</div>
          <div v-else class="approved-badge"><Icon name="check-circle" :size="14" class="inline-icon" /> Tasdiqlangan</div>

          <div class="actions">
            <button v-if="!comment.approved" class="approve" @click="approveComment(comment.id)">Tasdiqlash</button>
            <button class="delete" @click="deleteComment(comment.id)">{{ comment.approved ? "O'chirish" : "Rad etish" }}</button>
          </div>
        </div>
        <p v-if="comments.length === 0" class="empty-note">Hozircha izohlar yo'q</p>
      </div>
    </section>

    <!-- ============ 4) DOCTORLAR ============ -->
    <section v-show="selectedMainTab === 'doctors'" class="tab-section">
      <div class="card">
        <h2>{{ t.admin.doctorListTitle }}</h2>

        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{{ t.admin.colName }}</th>
                <th>{{ t.admin.colEmail }}</th>
                <th>{{ t.admin.colSpeciality }}</th>
                <th>{{ t.admin.colAction }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="doctor in doctors" :key="doctor.id">
                <td>{{ doctor.name }}</td>
                <td>{{ doctor.email }}</td>
                <td>{{ doctor.speciality }}</td>
                <td>
                  <button class="delete" @click="deleteDoctor(doctor.id)">{{ t.admin.deleteBtn }}</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- ============ 5) SAHIFALAR (bosh sahifaga yuklanadigan hammasi) ============ -->
    <section v-show="selectedMainTab === 'pages'" class="tab-section">

      <!-- BOSH SAHIFA SOZLAMALARI (HERO MATNI) -->
      <div class="card">
        <h2>{{ t.admin.heroSettingsTitle }}</h2>

        <input v-model="heroForm.heroTitle" :placeholder="t.admin.heroTitlePlaceholder" />
        <textarea v-model="heroForm.heroDesc" :placeholder="t.admin.heroDescPlaceholder"></textarea>

        <button @click="saveHeroSettings">
          {{ heroSaving ? t.admin.savingBtn : t.admin.saveBtn }}
        </button>
        <p v-if="heroSaved" class="save-success">{{ t.admin.savedMsg }}</p>
      </div>

      <!-- BANNER RASMLARI / ANIMATSIYALARI -->
      <div class="card">
        <h2>{{ t.admin.bannerSectionTitle }}</h2>
        <p class="section-hint">Rasm, GIF yoki video (animatsion banner) faylini kompyuteringizdan tanlang, yoki tayyor havola kiriting.</p>

        <!-- Fayldan tanlash: drag & drop yoki bosib tanlash -->
        <div
          class="dropzone"
          :class="{ 'is-dragover': isDragOver, 'has-file': !!bannerPreview }"
          @click="triggerFilePicker"
          @dragover.prevent="isDragOver = true"
          @dragleave.prevent="isDragOver = false"
          @drop.prevent="onBannerDrop"
        >
          <input
            ref="bannerFileInput"
            type="file"
            accept="image/*,video/mp4,video/webm"
            class="dropzone__input"
            @change="onBannerFileChange"
          />

          <template v-if="!bannerPreview">
            <svg class="dropzone__icon" viewBox="0 0 24 24" fill="none"><path d="M12 16V4M12 4 7 9M12 4l5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <p class="dropzone__text"><b>Faylni shu yerga tashlang</b> yoki bosib tanlang</p>
            <p class="dropzone__hint">PNG, JPG, GIF yoki MP4/WebM video · 4 MB gacha</p>
          </template>

          <template v-else>
            <video v-if="bannerMediaType === 'video'" :src="bannerPreview" class="dropzone__preview" muted loop autoplay playsinline></video>
            <img v-else :src="bannerPreview" class="dropzone__preview" alt="tanlangan banner" />
            <button type="button" class="dropzone__clear" @click.stop="clearBannerFile">Bekor qilish</button>
          </template>
        </div>

        <p v-if="bannerFileError" class="field-error">{{ bannerFileError }}</p>

        <div class="or-divider"><span>yoki havola orqali</span></div>

        <input v-model="newBannerUrl" :placeholder="t.admin.bannerUrlPlaceholder" :disabled="!!bannerPreview" />
        <button @click="addBanner" :disabled="(!bannerPreview && !newBannerUrl) || bannerSaving">
          {{ bannerSaving ? "Saqlanmoqda..." : t.admin.bannerAddBtn }}
        </button>

        <div class="banner-list">
          <div v-for="banner in banners" :key="banner.id" class="banner-item">
            <video v-if="banner.mediaType === 'video'" :src="banner.image" muted loop autoplay playsinline></video>
            <img v-else :src="banner.image" alt="banner" />
            <button class="delete" @click="deleteBanner(banner.id)">{{ t.admin.deleteBtn }}</button>
          </div>
          <p v-if="banners.length === 0" class="empty-note">{{ t.admin.bannerEmpty }}</p>
        </div>
      </div>

      <!-- ASOSIYLARI (HIGHLIGHTS) RASMLARI -->
      <div class="card">
        <h2>{{ t.admin.highlightSectionTitle }}</h2>
        <p class="section-hint">{{ t.admin.highlightSectionHint }}</p>

        <div class="highlight-tab-select">
          <button
            v-for="tab in highlightTabOptions" :key="tab.key"
            class="highlight-tab-btn"
            :class="{ 'is-active': tab.key === selectedHighlightTab }"
            @click="selectedHighlightTab = tab.key"
          >{{ tab.label }}</button>
        </div>

        <input v-model="newHighlightImageUrl" :placeholder="t.admin.highlightUrlPlaceholder" />
        <button @click="addHighlightImage">{{ t.admin.highlightAddBtnPrefix }} "{{ currentHighlightTabLabel }}"</button>

        <div class="banner-list">
          <div v-for="img in currentHighlightImages" :key="img.id" class="banner-item">
            <img :src="img.image" alt="highlight" />
            <button class="delete" @click="deleteHighlightImage(img.id)">{{ t.admin.deleteBtn }}</button>
          </div>
          <p v-if="currentHighlightImages.length === 0" class="empty-note">
            {{ t.admin.highlightEmptyPrefix }} "{{ currentHighlightTabLabel }}"
          </p>
        </div>
      </div>

    </section>

    <!-- ============ 6) KLINIKALAR ============ -->
    <section v-show="selectedMainTab === 'clinics'" class="tab-section">

      <div class="card">
        <h2>{{ t.admin.addClinicTitle }}</h2>

        <select v-model="selectedRegion" class="clinic-select">
          <option>Toshkent sh.</option>
          <option>Toshkent vil.</option>
          <option>Andijon</option>
          <option>Namangan</option>
          <option>Farg'ona</option>
          <option>Samarqand</option>
          <option>Buxoro</option>
          <option>Navoiy</option>
          <option>Jizzax</option>
          <option>Sirdaryo</option>
          <option>Qashqadaryo</option>
          <option>Surxondaryo</option>
          <option>Xorazm</option>
          <option>Qoraqalpog'iston</option>
        </select>

        <input v-model="clinic.name" :placeholder="t.admin.clinicNamePlaceholder" />
        <input v-model="clinic.phone" :placeholder="t.admin.clinicPhonePlaceholder" />
        <input v-model="clinic.adminPhone" :placeholder="t.admin.clinicAdminPhonePlaceholder" />
        <input v-model="clinic.address" :placeholder="t.admin.clinicAddressPlaceholder" />
        <input v-model="clinic.image" :placeholder="t.admin.clinicImagePlaceholder" />
        <input v-model="clinic.workStart" :placeholder="t.admin.clinicWorkStartPlaceholder" />
        <input v-model="clinic.workEnd" :placeholder="t.admin.clinicWorkEndPlaceholder" />
        <textarea v-model="clinic.description" :placeholder="t.admin.clinicDescPlaceholder"></textarea>
        <textarea v-model="clinic.services" :placeholder="t.admin.clinicServicesPlaceholder"></textarea>
        <textarea v-model="clinic.prices" :placeholder="t.admin.clinicPricesPlaceholder"></textarea>

        <button @click="addClinic">{{ t.admin.clinicAddBtn }}</button>
      </div>

      <div class="card">
        <h2>{{ t.admin.allClinicsTitle }}</h2>

        <div class="clinic-grid">
          <div
            v-for="item in clinics"
            :key="item.id"
            class="request"
          >
            <img
              :src="item.image"
              style="width:100%;height:180px;object-fit:cover;border-radius:10px"
            />
            <h3>{{ item.name }}</h3>
            <p>{{ item.region }}</p>
            <p>{{ item.address }}</p>
            <p>{{ item.phone }}</p>
            <p>{{ item.workStart }} - {{ item.workEnd }}</p>
            <button class="delete" @click="deleteClinic(item.id)">{{ t.admin.deleteBtn2 }}</button>
          </div>
        </div>
      </div>

    </section>

    <!-- ============ 7) FOYDALANUVCHILAR ============ -->
    <section v-show="selectedMainTab === 'users'" class="tab-section">
      <div class="card">
        <h2>Foydalanuvchilar</h2>
        <p class="section-hint">Saytda ro'yxatdan o'tgan barcha foydalanuvchilar (user, doctor, admin). Ma'lumotlarni tahrirlab, "Saqlash" tugmasini bosing — o'zgarishlar bazaga (mockapi) yoziladi. Bu yerdan rolni ham (user / doctor / admin) o'zgartirishingiz mumkin.</p>

        <div class="user-filter-tabs">
          <button
            v-for="opt in userRoleFilters" :key="opt.key"
            class="highlight-tab-btn"
            :class="{ 'is-active': opt.key === selectedUserRoleFilter }"
            @click="selectedUserRoleFilter = opt.key"
          >{{ opt.label }}</button>
        </div>

        <div v-for="user in filteredAllUsers" :key="user.id" class="request user-row">

          <template v-if="editingUserId === user.id">
            <input v-model="editForm.name" placeholder="Ism familiya" />
            <input v-model="editForm.email" placeholder="Email" />

            <label class="field-label">Rol</label>
            <select v-model="editForm.role" class="clinic-select">
              <option value="user">user</option>
              <option value="doctor">doctor</option>
              <option value="admin">admin</option>
            </select>

            <input v-if="editForm.role === 'doctor'" v-model="editForm.speciality" placeholder="Mutaxassislik" />

            <label class="approved-toggle">
              <input type="checkbox" v-model="editForm.approved" /> Tasdiqlangan
            </label>

            <div class="actions">
              <button class="approve" :disabled="userSaving" @click="saveUserEdit">
                {{ userSaving ? "Saqlanmoqda..." : "Saqlash" }}
              </button>
              <button class="delete" @click="cancelEditUser">Bekor qilish</button>
            </div>
          </template>

          <template v-else>
            <h3>{{ user.name || "—" }}</h3>
            <p>{{ user.email }}</p>
            <div class="user-badges">
              <span class="role-badge" :class="'role-' + user.role">{{ user.role }}</span>
              <span v-if="user.approved" class="badge-approved"><Icon name="check-circle" :size="13" class="inline-icon" /> Tasdiqlangan</span>
              <span v-else class="badge-pending"><Icon name="clock" :size="13" class="inline-icon" /> Kutilmoqda</span>
            </div>

            <div class="actions">
              <button @click="startEditUser(user)">Tahrirlash</button>
              <button class="delete" @click="deleteUserAccount(user.id)">O'chirish</button>
            </div>
          </template>

        </div>
        <p v-if="filteredAllUsers.length === 0" class="empty-note">Foydalanuvchilar topilmadi</p>
      </div>
    </section>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import axios from "axios";
import { useLang } from '../composables/useLang'
import { useTheme } from '../composables/useTheme'
import Icon from '../components/Icon.vue'

const { t } = useLang()
const { isDark } = useTheme()

const API_URL = "https://69e88ff255d62f3479794c5d.mockapi.io/api/maktab/odam";

/* === HONALAR (TAB) NAVIGATSIYASI === */
const selectedMainTab = ref('clients')

const mainTabs = computed(() => [
  { key: 'clients',  icon: 'phone',  label: 'Mijozlar',            badge: clientRequests.value.length || null },
  { key: 'bookings', icon: 'calendar', label: 'Qabullar',            badge: bookingRequests.value.length || null },
  { key: 'journals', icon: 'book', label: 'Jurnallar',           badge: appointments.value ? appointments.value.length : null },
  { key: 'requests', icon: 'new', label: "Yangi so'rovlar",      badge: pendingUsers.value.length || null },
  { key: 'messages', icon: 'chat', label: 'Xabarlar',            badge: messages.value.length || null },
  { key: 'ratings',  icon: 'star', label: 'Reytinglar',          badge: ratings.value.length || null },
  { key: 'comments', icon: 'thought', label: 'Izohlar',             badge: comments.value.length || null },
  { key: 'doctors',  icon: 'doctor', label: 'Doctorlar',            badge: null },
  { key: 'pages',    icon: 'home', label: 'Sahifalar',            badge: null },
  { key: 'clinics',  icon: 'clinic', label: 'Klinikalar',           badge: null },
  { key: 'users',    icon: 'users', label: 'Foydalanuvchilar',     badge: null },
])

const doctors      = ref([]);
const pendingUsers = ref([]);

/* === XABARLAR (SMS/MESSAGES) === */
const messages = ref([])
const messageReplyText = ref("")
const messageSending = ref(false)

const loadMessages = async () => {
  const res = await axios.get(API_URL)
  messages.value = res.data
    .filter(item => item.type === "message")
    .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
}

const sendMessage = async (userId) => {
  if (!messageReplyText.value.trim()) return
  messageSending.value = true
  try {
    await axios.post(API_URL, {
      type: "message",
      senderId: "admin",
      recipientId: userId,
      text: messageReplyText.value,
      sentAt: new Date().toISOString(),
      isFromAdmin: true
    })
    messageReplyText.value = ""
    await loadMessages()
  } catch (error) {
    console.error("Xabar yuborilmadi:", error)
  } finally {
    messageSending.value = false
  }
}

const deleteMessage = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  loadMessages()
}

/* === REYTINGLAR (RATINGS & REVIEWS) === */
const ratings = ref([])
const ratingFilterType = ref("all") // all, doctor, clinic

const loadRatings = async () => {
  const res = await axios.get(API_URL)
  ratings.value = res.data
    .filter(item => item.type === "rating")
    .sort((a, b) => new Date(b.ratedAt) - new Date(a.ratedAt))
}

const ApproveRating = async (id) => {
  const rating = ratings.value.find(r => r.id === id)
  await axios.put(`${API_URL}/${id}`, { ...rating, approved: true })
  await loadRatings()
}

const rejectRating = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  await loadRatings()
}

const filteredRatings = computed(() => {
  if (ratingFilterType.value === "all") return ratings.value
  return ratings.value.filter(r => r.ratingType === ratingFilterType.value)
})

/* === IZOHLAR (COMMENTS) === */
const comments = ref([])
const commentFilterType = ref("all") // all, approved, pending

const loadComments = async () => {
  const res = await axios.get(API_URL)
  comments.value = res.data
    .filter(item => item.type === "comment")
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

const approveComment = async (id) => {
  const comment = comments.value.find(c => c.id === id)
  await axios.put(`${API_URL}/${id}`, { ...comment, approved: true })
  await loadComments()
}

const deleteComment = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  await loadComments()
}

/* === TEST DATA YARATISH (DEMO UCHUN) === */
const createTestData = async () => {
  try {
    // Test xabarlari
    await axios.post(API_URL, {
      type: "message",
      userName: "Ali Karim",
      userEmail: "ali@example.com",
      recipientId: "admin",
      text: "Assalomu alaikum! Meni shifokorga yozib berish mumkinmi?",
      sentAt: new Date().toISOString(),
      isFromAdmin: false
    })

    // Test reytinglar
    await axios.post(API_URL, {
      type: "rating",
      ratingType: "doctor",
      targetName: "Dr. Dilmurod Karimov",
      userName: "Fatima Rahmatova",
      userEmail: "fatima@example.com",
      stars: 5,
      review: "Juda yaxshi shifokor! Tavsiya qilaman.",
      ratedAt: new Date().toISOString(),
      approved: false
    })

    await axios.post(API_URL, {
      type: "rating",
      ratingType: "clinic",
      targetName: "Toshkent Klinika",
      userName: "Shohjon Aliyev",
      userEmail: "shohjon@example.com",
      stars: 4,
      review: "Toza va qulay klinika, lekin kutish vaqti uzun.",
      ratedAt: new Date().toISOString(),
      approved: true
    })

    // Test izohlar
    await axios.post(API_URL, {
      type: "comment",
      userName: "Gulnoza Mirova",
      userEmail: "gulnoza@example.com",
      page: "Home",
      text: "Sayt juda chiroyli va foydali. Yana ko'proq imkoniyatlar istardim.",
      createdAt: new Date().toISOString(),
      approved: false
    })

    // Ko'rsatish
    await loadMessages()
    await loadRatings()
    await loadComments()
    alert("✅ Test ma'lumotlari yaratildi! Xabarlar, Reytinglar va Izohlar bo'limini tekshiring.")
  } catch (error) {
    console.error("Test data yaratilmadi:", error)
    alert("❌ Xatolik bor-yu!")
  }
}

const loadDoctors = async () => {
  const res = await axios.get(API_URL);
  doctors.value = res.data.filter(
    user => user.role === "doctor" && user.approved === true
  );
};

const loadPendingUsers = async () => {
  const res = await axios.get(API_URL);
  pendingUsers.value = res.data.filter(
    user => (user.role === "doctor" || user.role === "admin") && user.approved === false
  );
};

const deleteDoctor = async (id) => {
  await axios.delete(`${API_URL}/${id}`);
  loadDoctors();
};

const approveUser = async (id) => {
  const user = pendingUsers.value.find(u => u.id === id);
  await axios.put(`${API_URL}/${id}`, { ...user, approved: true });
  loadPendingUsers();
  loadDoctors();
  loadAllUsers();
};

const rejectUser = async (id) => {
  await axios.delete(`${API_URL}/${id}`);
  loadPendingUsers();
  loadAllUsers();
};

onMounted(()=>{
  loadPendingUsers()
  loadClinics()
  loadHeroSettings()
  loadBanners()
  loadHighlightImages()
  loadClientRequests()
  loadBookingRequests()
  loadAllUsers()
  loadDoctors()
  loadMessages()
  loadRatings()
  loadComments()
  // start polling for incoming requests so admin sees them in near-real-time
  pollTimer = setInterval(() => {
    loadClientRequests()
    loadBookingRequests()
    loadAllUsers()
    loadPendingUsers()
    loadDoctors()
    loadMessages()
    loadRatings()
    loadComments()
  }, 5000)
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})
const selectedRegion = ref("Toshkent sh.")

const clinic = ref({
  name: "",
  region: "",
  address: "",
  phone: "",
  adminPhone: "",
  workStart: "",
  workEnd: "",
  image: "",
  description: "",
  prices: "",
  services: "",
  showHome: true
})

const clinics = ref([])
const loadClinics = async () => {
  const res = await axios.get(API_URL)
  clinics.value = res.data.filter(item => item.type === "clinic")
}
const addClinic = async () => {
  if (!clinic.value.name) return

  await axios.post(API_URL,{
      type:"clinic",
      name:clinic.value.name,
      region:selectedRegion.value,
      address:clinic.value.address,
      phone:clinic.value.phone,
      adminPhone:clinic.value.adminPhone,
      workStart:clinic.value.workStart,
      workEnd:clinic.value.workEnd,
      image:clinic.value.image,
      description:clinic.value.description,
      prices:clinic.value.prices,
      services:clinic.value.services,
      showHome:true
  })

  clinic.value={
      name:"",
      region:"",
      address:"",
      phone:"",
      adminPhone:"",
      workStart:"",
      workEnd:"",
      image:"",
      description:"",
      prices:"",
      services:"",
      showHome:true
  }

  loadClinics()
}
const deleteClinic = async(id)=>{
   await axios.delete(`${API_URL}/${id}`)
   loadClinics()
}

/* === MIJOZLAR (klinika bilan bog'lanish so'rovlari) === */
const clientRequests = ref([])

const loadClientRequests = async () => {
  const res = await axios.get(API_URL)
  clientRequests.value = res.data
    .filter(item => item.type === "contact_request")
    .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
}

/* === QABULLAR (shifokorga yozilish so'rovlari) === */
const bookingRequests = ref([])

const loadBookingRequests = async () => {
  const res = await axios.get(API_URL)
  bookingRequests.value = res.data
    .filter(item => item.type === "doctor_booking")
    .sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt))
}

/* === APPOINTMENTS / JURNALLAR === */
const appointments = ref([])
const journalsDate = ref(new Date().toISOString().slice(0,10))

const loadAppointments = async () => {
  const res = await axios.get(API_URL)
  appointments.value = res.data
    .filter(item => item.type === 'appointment')
    .sort((a,b) => new Date(b.requestedAt) - new Date(a.requestedAt))
}

const appointmentsForDate = () => {
  return appointments.value.filter(a => a.appointmentDate === journalsDate.value)
    .sort((a,b) => (a.appointmentTime||'') > (b.appointmentTime||'') ? 1 : -1)
}

const confirmAppointment = async (id) => {
  const appt = appointments.value.find(a=>a.id===id)
  if (!appt) return
  // check if slot already confirmed
  const occupied = appointments.value.some(other =>
    other.id !== appt.id && other.status === 'confirmed' && other.appointmentDate === appt.appointmentDate && other.appointmentTime === appt.appointmentTime && (other.doctorId === appt.doctorId)
  )
  if (occupied) {
    // mark as busy instead
    await axios.put(`${API_URL}/${id}`, { status: 'busy' })
    // notify user
    await axios.post(API_URL, { type: 'message', senderId: 'admin', recipientId: appt.userEmail || appt.userPhone || appt.userName, text: `Kechirasiz, ${appt.appointmentDate} ${appt.appointmentTime} band bo'lib qolgan. Iltimos boshqa vaqt tanlang.`, sentAt: new Date().toISOString(), isFromAdmin: true })
  } else {
    await axios.put(`${API_URL}/${id}`, { status: 'confirmed', scheduledAt: new Date().toISOString() })
    await axios.post(API_URL, { type: 'message', senderId: 'admin', recipientId: appt.userEmail || appt.userPhone || appt.userName, text: `Sizning so'rovingiz tasdiqlandi: ${appt.appointmentDate} ${appt.appointmentTime}`, sentAt: new Date().toISOString(), isFromAdmin: true })
  }
  await loadAppointments()
}

const markAppointmentBusy = async (id) => {
  const appt = appointments.value.find(a=>a.id===id)
  if (!appt) return
  await axios.put(`${API_URL}/${id}`, { status: 'busy' })
  await axios.post(API_URL, { type: 'message', senderId: 'admin', recipientId: appt.userEmail || appt.userPhone || appt.userName, text: `Uzr, so'rovingiz uchun tanlangan vaqt band: ${appt.appointmentDate} ${appt.appointmentTime}`, sentAt: new Date().toISOString(), isFromAdmin: true })
  await loadAppointments()
}

const formatRequestDate = (dateStr) => {
  if (!dateStr) return "—"
  return new Date(dateStr).toLocaleString('uz-UZ', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

const callClient = (phone) => {
  if (!phone) return
  window.location.href = `tel:${phone}`
}

/* === BOSH SAHIFA SOZLAMALARI (HERO) === */
const heroForm    = ref({ heroTitle: "", heroDesc: "" })
const heroSaving  = ref(false)
const heroSaved   = ref(false)
let heroSettingsId = null

const loadHeroSettings = async () => {
  const res = await axios.get(API_URL)
  const settings = res.data.find(item => item.type === "settings")
  if (settings) {
    heroSettingsId = settings.id
    heroForm.value = {
      heroTitle: settings.heroTitle || "",
      heroDesc: settings.heroDesc || ""
    }
  }
}

const saveHeroSettings = async () => {
  heroSaving.value = true
  heroSaved.value = false
  try {
    if (heroSettingsId) {
      await axios.put(`${API_URL}/${heroSettingsId}`, {
        type: "settings",
        heroTitle: heroForm.value.heroTitle,
        heroDesc: heroForm.value.heroDesc
      })
    } else {
      const res = await axios.post(API_URL, {
        type: "settings",
        heroTitle: heroForm.value.heroTitle,
        heroDesc: heroForm.value.heroDesc
      })
      heroSettingsId = res.data.id
    }
    heroSaved.value = true
    setTimeout(() => heroSaved.value = false, 2000)
  } catch (error) {
    console.error("Sozlamalar saqlanmadi:", error)
  } finally {
    heroSaving.value = false
  }
}

/* === BANNER RASMLARI / ANIMATSIYALARI (fayldan yuklash + URL) ===
   MUHIM ESLATMA: mockapi.io faqat JSON saqlaydi, haqiqiy fayl serveri emas.
   Shu sababli tanlangan fayl base64 (Data URL) ko'rinishida "image" maydoniga
   yoziladi. Bu kichik fayllar (bir necha MB) uchun ishlaydi, lekin katta
   videolar yoki ko'p banner uchun mos emas — production loyihada fayllarni
   haqiqiy storage xizmatiga (masalan Firebase Storage, Cloudinary, S3)
   yuklab, faqat havolasini shu yerga saqlash to'g'riroq bo'ladi. */
const banners        = ref([])
const newBannerUrl    = ref("")
const bannerFileInput = ref(null)
const bannerPreview   = ref("")
const bannerMediaType = ref("image")
const bannerFileError = ref("")
const isDragOver       = ref(false)

const MAX_IMAGE_SIZE = 4 * 1024 * 1024  // 4 MB — rasm/GIF uchun
const MAX_VIDEO_SIZE = 1.2 * 1024 * 1024 // 1.2 MB — video uchun (base64'da ~1.6 MB bo'ladi, mockapi shuni ko'tara oladi)

const loadBanners = async () => {
  const res = await axios.get(API_URL)
  banners.value = res.data.filter(item => item.type === "banner")
}

function triggerFilePicker() {
  if (bannerPreview.value) return
  bannerFileInput.value?.click()
}

function readBannerFile(file) {
  bannerFileError.value = ""
  if (!file) return

  const isVideo = file.type.startsWith('video/')
  const isImage = file.type.startsWith('image/')
  if (!isVideo && !isImage) {
    bannerFileError.value = "Faqat rasm (jpg, png, gif) yoki video (mp4, webm) fayllarini tanlang."
    return
  }
  if (file.size > (isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE)) {
    bannerFileError.value = isVideo
      ? "Video hajmi 1.2 MB dan oshmasligi kerak (mockapi.io katta fayllarni qabul qilmaydi). Buning o'rniga videoni YouTube/Cloudinary'ga yuklab, havolasini pastdagi 'yoki havola orqali' maydoniga kiriting."
      : "Fayl hajmi 4 MB dan oshmasligi kerak."
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    bannerPreview.value = reader.result
    bannerMediaType.value = isVideo ? 'video' : 'image'
    newBannerUrl.value = "" // fayl tanlanganda URL maydoni o'chiriladi
  }
  reader.onerror = () => {
    bannerFileError.value = "Faylni o'qib bo'lmadi, qaytadan urinib ko'ring."
  }
  reader.readAsDataURL(file)
}

function onBannerFileChange(e) {
  const file = e.target.files?.[0]
  readBannerFile(file)
}

function onBannerDrop(e) {
  isDragOver.value = false
  const file = e.dataTransfer.files?.[0]
  readBannerFile(file)
}

function clearBannerFile() {
  bannerPreview.value = ""
  bannerMediaType.value = "image"
  bannerFileError.value = ""
  if (bannerFileInput.value) bannerFileInput.value.value = ""
}

function guessMediaTypeFromUrl(url) {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url) ? 'video' : 'image'
}

const bannerSaving = ref(false)

const addBanner = async () => {
  const usingFile = !!bannerPreview.value
  const image = usingFile ? bannerPreview.value : newBannerUrl.value
  if (!image) return

  const mediaType = usingFile ? bannerMediaType.value : guessMediaTypeFromUrl(newBannerUrl.value)
  bannerFileError.value = ""
  bannerSaving.value = true

  try {
    await axios.post(API_URL, {
      type: "banner",
      image,
      mediaType
    })
    newBannerUrl.value = ""
    clearBannerFile()
    await loadBanners()
  } catch (error) {
    // mockapi.io haqiqiy fayl serveri emas — base64'ga aylantirilgan video/rasm
    // juda katta bo'lsa, so'rov shu yerda rad etiladi (odatda 413 yoki tarmoq xatosi).
    console.error("Banner qo'shilmadi:", error)
    if (usingFile && mediaType === 'video') {
      bannerFileError.value = "Video saqlanmadi — fayl hajmi serverga nisbatan katta bo'lishi mumkin. Videoni biror hosting (masalan YouTube, Cloudinary) ga yuklab, havolasini 'yoki havola orqali' maydoniga joylashtirib ko'ring."
    } else {
      bannerFileError.value = "Banner saqlanmadi. Internet aloqasini tekshirib, qayta urinib ko'ring."
    }
  } finally {
    bannerSaving.value = false
  }
}

const deleteBanner = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  loadBanners()
}

/* === ASOSIYLARI (HIGHLIGHTS) RASMLARI === */
const highlightTabOptions = computed(() => [
  { key: 'fast', label: t.value.home.highlightFastLabel },
  { key: 'doctors', label: t.value.home.highlightDoctorsLabel },
  { key: 'clinics', label: t.value.home.highlightClinicsLabel },
  { key: 'care', label: t.value.home.highlightCareLabel }
])

const selectedHighlightTab = ref('fast')
const newHighlightImageUrl = ref("")
const highlightImages = ref([])

const currentHighlightTabLabel = computed(() => {
  const tab = highlightTabOptions.value.find(opt => opt.key === selectedHighlightTab.value)
  return tab ? tab.label : ""
})

const currentHighlightImages = computed(() =>
  highlightImages.value.filter(img => img.tabKey === selectedHighlightTab.value)
)

const loadHighlightImages = async () => {
  const res = await axios.get(API_URL)
  highlightImages.value = res.data.filter(item => item.type === "highlight")
}

const addHighlightImage = async () => {
  if (!newHighlightImageUrl.value) return
  await axios.post(API_URL, {
    type: "highlight",
    tabKey: selectedHighlightTab.value,
    image: newHighlightImageUrl.value
  })
  newHighlightImageUrl.value = ""
  loadHighlightImages()
}

const deleteHighlightImage = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  loadHighlightImages()
}

/* === FOYDALANUVCHILAR (saytdagi hamma ro'yxatdan o'tgan odamlar) === */
const allUsers = ref([])

let pollTimer = null

const loadAllUsers = async () => {
  const res = await axios.get(API_URL)
  allUsers.value = res.data.filter(
    item => item.role === "user" || item.role === "doctor" || item.role === "admin"
  )
}

const userRoleFilters = [
  { key: 'all',    label: 'Hammasi' },
  { key: 'user',   label: 'User' },
  { key: 'doctor', label: 'Doctor' },
  { key: 'admin',  label: 'Admin' },
]
const selectedUserRoleFilter = ref('all')

const filteredAllUsers = computed(() => {
  if (selectedUserRoleFilter.value === 'all') return allUsers.value
  return allUsers.value.filter(u => u.role === selectedUserRoleFilter.value)
})

const editingUserId = ref(null)
const editForm = ref({})
const userSaving = ref(false)

const startEditUser = (user) => {
  editingUserId.value = user.id
  editForm.value = { ...user }
}

const cancelEditUser = () => {
  editingUserId.value = null
  editForm.value = {}
}

const saveUserEdit = async () => {
  if (!editingUserId.value) return
  userSaving.value = true
  try {
    await axios.put(`${API_URL}/${editingUserId.value}`, editForm.value)
    editingUserId.value = null
    editForm.value = {}
    await loadAllUsers()
    await loadDoctors()
    await loadPendingUsers()
  } catch (error) {
    console.error("Foydalanuvchi ma'lumotlari saqlanmadi:", error)
  } finally {
    userSaving.value = false
  }
}

const deleteUserAccount = async (id) => {
  await axios.delete(`${API_URL}/${id}`)
  loadAllUsers()
  loadDoctors()
  loadPendingUsers()
}
</script>

<style scoped>
.inline-icon { vertical-align: -2px; margin-right: 4px; }

.admin {
  --bg: #ffffff;
  --bg-dark: #000000;
  --surface: #f5f5f7;
  --surface-dark: #1c1c1e;
  --text: #1d1d1f;
  --text-dark: #f5f5f7;
  --text-muted: #6e6e73;
  --text-muted-dark: #98989d;
  --border: rgba(0,0,0,0.08);
  --border-dark: rgba(255,255,255,0.12);
  --accent: #06c;
  --accent-dark: #2997ff;

  min-height: 100vh;
  padding: 40px;
  background: var(--bg);
  color: var(--text);
  transition: background 0.3s ease, color 0.3s ease;
}

.admin.dark {
  background: var(--bg-dark);
}

h1 {
  text-align: center;
  color: var(--accent);
  margin-bottom: 30px;
}

/* ============ TAB NAVIGATSIYASI ============ */
.tab-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 26px;
  padding-bottom: 4px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  font-weight: 600;
  font-size: 14px;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.25s ease;
  flex: 0 0 auto;
}

.admin.dark .tab-btn {
  border-color: var(--border-dark);
  background: var(--surface-dark);
  color: var(--text-muted-dark);
}

.tab-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.tab-btn.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.tab-btn__icon { display: inline-flex; align-items: center; line-height: 1; }

.tab-btn__badge {
  background: rgba(255,255,255,.25);
  border-radius: 999px;
  padding: 1px 8px;
  font-size: 12px;
}

.tab-btn:not(.is-active) .tab-btn__badge {
  background: #ff3b30;
  color: #fff;
}

.tab-section {
  animation: fadeIn 0.25s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to   { opacity: 1; transform: translateY(0); }
}

.card {
  background: var(--surface);
  color: var(--text);
  padding: 25px;
  border-radius: 16px;
  margin-bottom: 25px;
  box-shadow: 0 10px 25px rgba(0,0,0,.08);
  transition: background 0.3s ease, color 0.3s ease;
}

.admin.dark .card {
  background: var(--surface-dark);
  color: var(--text-dark);
  box-shadow: 0 10px 25px rgba(0,0,0,.3);
}

.card h2 {
  margin-bottom: 15px;
  color: var(--text);
}

.admin.dark .card h2 {
  color: var(--text-dark);
}

input {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  box-sizing: border-box;
  background: var(--surface);
  color: var(--text);
  transition: all 0.3s ease;
}

.admin.dark input {
  background: #374151;
  border-color: var(--border-dark);
  color: var(--text-dark);
}

input:focus {
  outline: none;
  border-color: var(--accent);
}

input:disabled {
  opacity: .5;
  cursor: not-allowed;
}

textarea {
  width: 100%;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  box-sizing: border-box;
  font-family: inherit;
  resize: vertical;
  min-height: 80px;
  background: var(--surface);
  color: var(--text);
  transition: all 0.3s ease;
}

.admin.dark textarea {
  background: #374151;
  border-color: var(--border-dark);
  color: var(--text-dark);
}

textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.clinic-select {
  width: 100%;
  padding: 13px 18px;
  margin-bottom: 12px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 14px;
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  color: #06c;
  transition: all 0.25s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.5);
}

.admin.dark .clinic-select {
  background: rgba(55, 65, 81, 0.7);
  border-color: rgba(148, 163, 184, 0.3);
  color: #2997ff;
}

.clinic-select:hover {
  background: rgba(255, 255, 255, 0.85);
  border-color: rgba(59, 130, 246, 0.5);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.7);
}

.admin.dark .clinic-select:hover {
  background: rgba(55, 65, 81, 0.9);
  border-color: rgba(147, 197, 253, 0.5);
}

.clinic-select:focus {
  outline: none;
  border-color: rgba(59, 130, 246, 0.8);
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15), 0 8px 25px rgba(59, 130, 246, 0.15), inset 0 1px 2px rgba(255, 255, 255, 0.8);
}

.admin.dark .clinic-select:focus {
  background: rgba(55, 65, 81, 1);
  border-color: rgba(147, 197, 253, 0.8);
}

.clinic-select option {
  background: white;
  color: #06c;
  padding: 10px 12px;
  font-weight: 500;
}

.admin.dark .clinic-select option {
  background: #2d3748;
  color: #2997ff;
}

button {
  border: none;
  padding: 12px 18px;
  border-radius: 10px;
  cursor: pointer;
  color: white;
  background: var(--accent);
  transition: all 0.3s ease;
}

button:hover { opacity: .9; }
button:disabled { opacity: .45; cursor: not-allowed; }

.request {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 15px;
  transition: all 0.3s ease;
}

.admin.dark .request {
  border-color: var(--border-dark);
  background: #2d3748;
}

.request h3,
.request p {
  color: var(--text);
}

.admin.dark .request h3,
.admin.dark .request p {
  color: var(--text-dark);
}

.request span {
  display: inline-block;
  margin-top: 8px;
  background: rgba(0,102,204,.1);
  color: var(--accent);
  padding: 4px 10px;
  border-radius: 20px;
  transition: all 0.3s ease;
}

.admin.dark .request span {
  background: rgba(147, 197, 253, 0.2);
  color: #2997ff;
}

.actions { margin-top: 15px; display: flex; flex-wrap: wrap; gap: 10px; }
.approve { background: #34c759; }
.delete  { background: #ff3b30; }

.client-phone {
  color: var(--accent);
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
}
.request-date {
  font-size: 12.5px;
  color: var(--text-muted) !important;
}

.table-scroll {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

table { width: 100%; min-width: 480px; border-collapse: collapse; }

tbody tr {
  transition: all 0.3s ease;
}

th, td {
  border-bottom: 1px solid #e2e8f0;
  padding: 12px;
  text-align: left;
  color: var(--text);
}

.admin.dark th,
.admin.dark td {
  border-color: var(--border-dark);
  color: var(--text-dark);
}

th {
  background: #eff6ff;
}

.admin.dark th {
  background: #1f2937;
}

/* Saqlandi xabari */
.save-success {
  color: #34c759;
  font-weight: 600;
  font-size: 14px;
  margin-top: 8px;
}

/* ============ BANNER DROPZONE (fayldan tanlash) ============ */
.section-hint {
  font-size: 13px;
  color: var(--text-muted);
  margin: -6px 0 16px;
  line-height: 1.5;
}

.dropzone {
  position: relative;
  border: 1.5px dashed var(--border);
  border-radius: 14px;
  padding: 28px 18px;
  text-align: center;
  cursor: pointer;
  background: rgba(37, 99, 235, 0.02);
  transition: border-color .25s ease, background .25s ease, transform .15s ease;
  margin-bottom: 14px;
}
.admin.dark .dropzone {
  border-color: var(--border-dark);
  background: rgba(147, 197, 253, 0.04);
}
.dropzone:hover { border-color: var(--accent); background: rgba(37, 99, 235, 0.05); }
.dropzone.is-dragover {
  border-color: var(--accent);
  background: rgba(37, 99, 235, 0.09);
  transform: scale(1.01);
}
.dropzone.has-file { cursor: default; padding: 14px; }
.dropzone__input { position: absolute; inset: 0; opacity: 0; pointer-events: none; }
.dropzone__icon { width: 30px; height: 30px; color: var(--accent); margin-bottom: 10px; }
.dropzone__text { font-size: 14px; color: var(--text); margin: 0; }
.dropzone__text b { font-weight: 600; }
.dropzone__hint { font-size: 12px; color: var(--text-muted); margin: 6px 0 0; }
.dropzone__preview {
  width: 100%; max-height: 220px; object-fit: cover; border-radius: 10px; display: block;
}
.dropzone__clear {
  margin-top: 12px; background: #ff3b30; font-size: 13px; padding: 8px 16px;
}

.field-error {
  color: #ff3b30; font-size: 13px; margin: -6px 0 14px; font-weight: 500;
}

.or-divider {
  display: flex; align-items: center; gap: 12px; margin: 4px 0 14px;
  color: var(--text-muted); font-size: 12px; text-transform: uppercase; letter-spacing: .05em;
}
.or-divider::before, .or-divider::after {
  content: ""; flex: 1; height: 1px; background: var(--border);
}
.admin.dark .or-divider::before, .admin.dark .or-divider::after { background: var(--border-dark); }

/* Banner rasmlari ro'yxati */
.banner-list {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
}
.banner-item {
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--surface);
}
.admin.dark .banner-item {
  border-color: var(--border-dark);
  background: #374151;
}
.banner-item img,
.banner-item video {
  width: 100%;
  height: 100px;
  object-fit: cover;
  display: block;
}
.banner-item button {
  width: 100%;
  border-radius: 0;
  font-size: 13px;
  padding: 8px;
}
.empty-note {
  color: var(--text-muted);
  font-size: 14px;
  grid-column: 1 / -1;
}

/* Asosiylari (highlights) bo'limi */
.highlight-tab-select {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.highlight-tab-btn {
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.25s ease;
}
.admin.dark .highlight-tab-btn {
  border-color: var(--border-dark);
}
.highlight-tab-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.highlight-tab-btn.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

/* Klinikalar grid */
.clinic-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

/* ============ XABARLAR (MESSAGES) ============ */
.message-item {
  border-left: 4px solid var(--accent-dark, #2997ff);
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.message-time {
  font-size: 12px;
  color: var(--text-muted);
}

.message-from {
  font-size: 13px;
  color: var(--text-muted);
  margin: 4px 0;
}

.message-content {
  background: rgba(59, 130, 246, 0.05);
  padding: 12px;
  border-radius: 8px;
  margin: 10px 0;
  line-height: 1.5;
  word-wrap: break-word;
}

.admin.dark .message-content {
  background: rgba(147, 197, 253, 0.08);
}

.admin-badge {
  display: inline-block;
  background: rgba(52,199,89,.12);
  color: #248a3d;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 10px;
}

.admin.dark .admin-badge {
  background: rgba(34, 197, 94, 0.2);
  color: #34c759;
}

/* ============ REYTINGLAR (RATINGS) ============ */
.rating-item {
  border-left: 4px solid #ff9f0a;
}

.rating-filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.rating-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.stars {
  display: flex;
  gap: 2px;
}

.star {
  font-size: 16px;
  color: #cbd5e1;
  transition: color 0.2s ease;
}

.admin.dark .star {
  color: #64748b;
}

.star.filled {
  color: #ff9f0a;
}

.rating-from {
  font-size: 13px;
  color: var(--text-muted);
  margin: 4px 0;
}

.rating-type {
  font-size: 13px;
  color: var(--accent);
  margin-bottom: 6px;
  font-weight: 500;
}

.rating-content {
  background: rgba(245, 158, 11, 0.05);
  padding: 12px;
  border-radius: 8px;
  margin: 10px 0;
  line-height: 1.5;
  word-wrap: break-word;
}

.admin.dark .rating-content {
  background: rgba(245, 158, 11, 0.08);
}

.pending-badge {
  display: inline-block;
  background: rgba(255,159,10,.15);
  color: #c26200;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 10px;
  margin-right: 6px;
}

.admin.dark .pending-badge {
  background: rgba(251, 191, 36, 0.2);
  color: #ff9f0a;
}

.approved-badge {
  display: inline-block;
  background: rgba(52,199,89,.12);
  color: #248a3d;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 10px;
}

.admin.dark .approved-badge {
  background: rgba(34, 197, 94, 0.2);
  color: #34c759;
}

/* ============ IZOHLAR (COMMENTS) ============ */
.comment-item {
  border-left: 4px solid #af52de;
}

.comment-filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.comment-time {
  font-size: 12px;
  color: var(--text-muted);
}

.comment-from {
  font-size: 13px;
  color: var(--text-muted);
  margin: 4px 0;
}

.comment-page {
  font-size: 13px;
  color: var(--accent);
  margin: 6px 0;
  font-weight: 500;
}

.comment-content {
  background: rgba(139, 92, 246, 0.05);
  padding: 12px;
  border-radius: 8px;
  margin: 10px 0;
  line-height: 1.5;
  word-wrap: break-word;
}

.admin.dark .comment-content {
  background: rgba(168, 85, 247, 0.08);
}

/* Foydalanuvchilar bo'limi */
.user-filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  margin: -4px 0 6px;
}
.approved-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text);
  margin-bottom: 12px;
  cursor: pointer;
}
.admin.dark .approved-toggle { color: var(--text-dark); }
.approved-toggle input { width: auto; margin: 0; }

.user-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}
.role-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12.5px;
  font-weight: 600;
  background: rgba(0,102,204,.1);
  color: var(--accent);
}
.role-badge.role-admin { background: rgba(255,59,48,.12); color: #ff3b30; }
.role-badge.role-doctor { background: rgba(52,199,89,.12); color: #248a3d; }
.role-badge.role-user { background: rgba(0,102,204,.1); color: var(--accent); }
.admin.dark .role-badge.role-admin { background: rgba(248,113,113,.18); color: #ff453a; }
.admin.dark .role-badge.role-doctor { background: rgba(74,222,128,.18); color: #34c759; }
.admin.dark .role-badge.role-user { background: rgba(147,197,253,.18); color: #2997ff; }

.badge-approved {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12.5px;
  font-weight: 600;
  background: rgba(52,199,89,.12);
  color: #248a3d;
}
.badge-pending {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12.5px;
  font-weight: 600;
  background: rgba(255,159,10,.15);
  color: #c26200;
}
.admin.dark .badge-approved { background: rgba(74,222,128,.18); color: #34c759; }
.admin.dark .badge-pending { background: rgba(251,191,36,.18); color: #ff9f0a; }

/* ============ RESPONSIVE: PLANSHET / NOUTBUK ============ */
@media (max-width: 1024px) {
  .admin { padding: 28px 20px; }
  .clinic-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
}

/* ============ RESPONSIVE: TELEFON ============ */
@media (max-width: 640px) {
  .admin { padding: 16px 12px; }
  h1 { font-size: 22px; margin-bottom: 20px; }

  .card { padding: 16px; border-radius: 14px; }
  .card h2 { font-size: 17px; }

  .tab-nav {
    gap: 8px;
    margin-bottom: 18px;
  }
  .tab-btn { padding: 9px 14px; font-size: 13px; }
  .tab-btn__label { display: inline; }

  input, textarea, .clinic-select, button {
    font-size: 15px;
  }

  .actions { flex-direction: column; }
  .actions button { width: 100%; }

  .clinic-grid { grid-template-columns: 1fr; }
  .banner-list { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
}

/* ============ RESPONSIVE: KATTA DESKTOP / PC ============ */
@media (min-width: 1400px) {
  .admin {
    max-width: 1180px;
    margin: 0 auto;
    padding: 48px 24px;
  }
}
</style>