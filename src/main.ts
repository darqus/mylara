import '@grid-ui/vue/styles.css'
import './css/app.scss'

import { createApp } from 'vue'

import { addJsonLd, buildOrganizationJsonLd } from '@/utils/seo-dom'

import App from './App.vue'
import router from './router'

addJsonLd(buildOrganizationJsonLd())

createApp(App).use(router).mount('#app')
