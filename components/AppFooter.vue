<template>
  <footer class="bg-primary-dark text-white" role="contentinfo">
    <div class="container">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 py-16">
        <!-- Company Info -->
        <div>
          <NuxtLink to="/" class="inline-block mb-6 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-primary-dark rounded-sm" aria-label="VP Associates Home">
            <img
              src="/images/vp-logo.svg"
              alt="VP & Associates, Inc. Logo"
              class="w-60 max-w-full h-auto"
              width="605"
              height="126"
              loading="lazy"
            />
          </NuxtLink>
          <p class="text-neutral-400 mb-4">
            Structural engineering for Tampa Bay and beyond, backed by over 30 years of combined experience.
          </p>
          <p class="text-neutral-400 text-sm mb-6">
            Structural engineering &amp; steel detailing
          </p>
        </div>

        <!-- Quick Links -->
        <div>
          <h3 class="text-lg font-semibold mb-4">Quick Links</h3>
          <ul class="space-y-2">
            <li>
              <NuxtLink to="/about" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                About Us
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/services" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Services
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/projects" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Projects Portfolio
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/contact" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Contact Us
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Services -->
        <div>
          <h3 class="text-lg font-semibold mb-4">Our Services</h3>
          <ul class="space-y-2">
            <li>
              <NuxtLink to="/services/structural-steel-design-2" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Structural Steel Design
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/services/concrete-design" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Concrete Design
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/services/foundation-design" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Foundation Design
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/services/seawall-design" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Seawall Design
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/services/steel-detailing" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                Steel Detailing
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/services" class="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors text-sm font-semibold focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                View All Services →
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Contact Info -->
        <div>
          <h3 class="text-lg font-semibold mb-4">Contact Info</h3>
          <address class="not-italic space-y-3 text-neutral-400">
            <p class="flex items-start gap-3">
              <Icon name="mdi:map-marker" class="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>Tampa Bay Area, Florida</span>
            </p>
            <p class="flex items-center gap-3">
              <Icon name="mdi:phone" class="w-5 h-5 flex-shrink-0" />
              <a :href="`tel:${PHONE_HREF}`" class="hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                {{ PHONE }}
              </a>
            </p>
            <p class="flex items-center gap-3">
              <Icon name="mdi:email" class="w-5 h-5 flex-shrink-0" />
              <a href="mailto:info@vp-associates.com" class="hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1">
                info@vp-associates.com
              </a>
            </p>
          </address>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="border-t border-white/15 py-6">
        <div class="flex flex-col md:flex-row justify-between items-center gap-4">
          <p class="text-neutral-400 text-sm text-center md:text-left">
            &copy; {{ currentYear }} VP Associates. All rights reserved.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-4 text-sm">
            <LazyPwaInstallPrompt />
            <NuxtLink to="/sitemap" class="text-neutral-400 hover:text-white transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1" aria-label="Site Map">
              Site Map
            </NuxtLink>
            <a href="https://www.linkedin.com/company/vp-&-associates-inc" target="_blank" rel="noopener noreferrer" class="text-neutral-400 hover:text-white transition-colors flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-dark rounded-sm px-2 py-1" aria-label="LinkedIn">
              <Icon name="mdi:linkedin" class="w-5 h-5" />
              <span class="hidden sm:inline">LinkedIn</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { PHONE, PHONE_HREF } from '~/utils/contact'

const currentYear = new Date().getFullYear()
</script>
