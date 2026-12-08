<script setup lang="ts">
import { GCard, GCardSection, GIcon, GImg, GLink, GSeparator } from '@grid-ui/vue'
import { ref } from 'vue'

import PrivacyPolicyDialog from '@/components/common/PrivacyPolicyDialog.vue'
import TermsOfUseDialog from '@/components/common/TermsOfUseDialog.vue'
import { APP_VERSION, BUILD_DATE } from '@/utils/meta'

// Function to clean phone number for tel: link
const cleanPhoneNumber = (phone: string): string => phone.replace(/(?!^)\D/g, '')

// Public assets live at the Vite base (the GitHub Pages project path in prod).
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`

// Social media links and QR codes from environment variables
const socialMedia = [
  {
    name: 'Telegram',
    qrCode: 'qr-telegram.svg',
    url: import.meta.env.VITE_SOCIAL_TELEGRAM_URL,
  },
  {
    name: 'WhatsApp',
    qrCode: 'qr-whatsapp.svg',
    url: import.meta.env.VITE_SOCIAL_WHATSAPP_URL,
  },
  {
    name: 'Instagram',
    qrCode: 'qr-instagram.svg',
    url: import.meta.env.VITE_SOCIAL_INSTAGRAM_URL,
  },
]

// Contact information from environment variables
const contacts = [
  {
    icon: 'phone',
    label: 'Телефон',
    value: import.meta.env.VITE_CONTACT_PHONE,
    href: `tel:${cleanPhoneNumber(import.meta.env.VITE_CONTACT_PHONE ?? '')}`,
  },
  {
    icon: 'email',
    label: 'Email',
    value: import.meta.env.VITE_CONTACT_EMAIL,
    href: `mailto:${import.meta.env.VITE_CONTACT_EMAIL}`,
  },
  {
    icon: 'location',
    label: 'Адрес',
    value: import.meta.env.VITE_CONTACT_ADDRESS,
    href: '',
  },
]

// Modals
const showPrivacyPolicy = ref(false)
const showTermsOfUse = ref(false)
</script>

<template>
  <footer class="landing-footer">
    <div class="landing-footer__inner">
      <div class="landing-footer__brand">
        <img
          :src="asset('logo.svg')"
          alt="MyLara"
          class="landing-footer__logo"
        />
        <p class="landing-footer__tagline">Ваш надежный партнер в мире технологий и инноваций.</p>
        <small class="landing-footer__version">v{{ APP_VERSION }} {{ BUILD_DATE }}</small>
      </div>

      <div class="landing-footer__contacts">
        <h2 class="landing-footer__heading">Контакты</h2>
        <ul class="landing-footer__contact-list">
          <li
            v-for="contact in contacts"
            :key="contact.label"
            class="landing-footer__contact"
          >
            <GIcon
              :name="contact.icon"
              class="landing-footer__contact-icon"
              size="1.25rem"
            />
            <div class="landing-footer__contact-body">
              <span class="landing-footer__contact-label">{{ contact.label }}</span>
              <GLink
                v-if="contact.href"
                :href="contact.href"
                tone="accent"
              >
                {{ contact.value }}
              </GLink>
              <span v-else>{{ contact.value }}</span>
            </div>
          </li>
        </ul>
      </div>

      <div class="landing-footer__social">
        <h2 class="landing-footer__heading">Мы в соцсетях</h2>
        <div class="landing-footer__social-grid">
          <GCard
            v-for="social in socialMedia"
            :key="social.name"
            as="article"
            class="landing-footer__social-card"
            padding="none"
          >
            <GCardSection>
              <GLink
                :href="social.url"
                class="landing-footer__social-link"
                target="_blank"
              >
                <GImg
                  :alt="`QR код ${social.name}`"
                  :src="asset(social.qrCode)"
                  class="landing-footer__qr"
                  fit="contain"
                  ratio="1"
                >
                  <template #error>
                    <div class="landing-footer__qr-fallback">
                      <GIcon
                        name="qr-code"
                        size="60px"
                      />
                    </div>
                  </template>
                </GImg>
                <span class="landing-footer__social-name">{{ social.name }}</span>
              </GLink>
            </GCardSection>
          </GCard>
        </div>
      </div>

      <GSeparator class="landing-footer__separator" />

      <div class="landing-footer__bottom">
        <span>© {{ new Date().getFullYear() }} MyLara. Все права защищены.</span>
        <div class="landing-footer__legal">
          <button
            class="landing-footer__legal-link"
            type="button"
            @click="showPrivacyPolicy = true"
          >
            Политика конфиденциальности
          </button>
          <span aria-hidden="true">|</span>
          <button
            class="landing-footer__legal-link"
            type="button"
            @click="showTermsOfUse = true"
          >
            Условия использования
          </button>
        </div>
      </div>
    </div>

    <PrivacyPolicyDialog v-model="showPrivacyPolicy" />
    <TermsOfUseDialog v-model="showTermsOfUse" />
  </footer>
</template>
