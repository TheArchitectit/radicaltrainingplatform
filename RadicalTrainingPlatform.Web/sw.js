// Bumped to v2 when the precache list was completed (Sprints 29-30): changing
// the bytes is what tells a browser to install the new worker, and the added
// entries only reach an existing install through an install event.
// Bumped to v3 by S37-01, which added a core module to the app's import graph.
// Bumped to v4 by S37-03, which added a view module. An installed worker keeps
// serving its own precache list, so a module added to the list reaches an
// existing install only through a new install event.
// Bumped to v5 by S37-05/07, which added a data module, a core module and a
// view module. Same rule: the added entries reach an existing install only
// through a new install event.
// Bumped to v7 by the source-split pass (2026-10-26): the scenario registry,
// the CLI command tables, the progress persistence layer and both stylesheets
// were split into modules and partials. Every new file is precached below —
// a module an installed worker does not have is a feature that dies offline.
const CACHE_NAME = 'labsim-v7';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/components.css',
  './css/components-base.css',
  './css/components-shell.css',
  './css/components-content.css',
  './css/components-forms.css',
  './css/components-notifications.css',
  './css/components-utility.css',
  './css/study.css',
  './css/study-page.css',
  './css/study-tracks.css',
  './css/study-lesson.css',
  './css/study-practice.css',
  './css/study-demo.css',
  './css/study-completion.css',
  './css/study-tutor.css',
  './css/study-search.css',
  './css/study-coverage.css',
  './js/app.js',
  './js/boot-sw.js',
  './js/core/BridgeClient.js',
  './js/core/CLIService.js',
  './js/core/CLINutanixCommands.js',
  './js/core/CLIPlatformCommands.js',
  './js/core/CompletionPanel.js',
  './js/core/ContentFormats.js',
  './js/core/ContentSearch.js',
  './js/core/DemoMode.js',
  './js/core/EventBus.js',
  './js/core/OptionShuffle.js',
  './js/core/ProgressPersistence.js',
  './js/core/ProgressStore.js',
  './js/core/RouteLabels.js',
  './js/core/Router.js',
  './js/core/StateEngine.js',
  './js/core/StateStore.js',
  './js/core/TutorClient.js',
  './js/data/content-links.js',
  './js/data/tutor-recorded.js',
  './js/components/CLITerminal.js',
  './js/components/Confirm.js',
  './js/components/DemoBanner.js',
  './js/components/EntityTable.js',
  './js/components/ThemeToggle.js',
  './js/components/Toast.js',
  './js/components/Wizard.js',
  './js/views/BaseView.js',
  './js/views/demo-mode.js',
  './js/views/nca-lab.js',
  './js/views/decision-lab.js',
  './js/views/tutor-panel.js',
  './js/views/PlaceholderView.js',
  './js/views/ai-gpu.js',
  './js/views/ai-models.js',
  './js/views/ai-monitoring.js',
  './js/views/ai-nai.js',
  './js/views/ai-tools.js',
  './js/views/ci-console.js',
  './js/views/ci-deploy.js',
  './js/views/ci-monitoring.js',
  './js/views/ci-networking.js',
  './js/views/ci-scaling.js',
  './js/views/pc-alerts.js',
  './js/views/pc-api.js',
  './js/views/pc-audit.js',
  './js/views/pc-calm.js',
  './js/views/pc-categories.js',
  './js/views/pc-clusters.js',
  './js/views/pc-dashboard.js',
  './js/views/pc-flow.js',
  './js/views/pc-insights.js',
  './js/views/pc-lcm.js',
  './js/views/pc-leap.js',
  './js/views/pc-network.js',
  './js/views/pc-planning.js',
  './js/views/pc-projects.js',
  './js/views/pc-rbac.js',
  './js/views/pc-reports.js',
  './js/views/pc-settings.js',
  './js/views/pc-vms.js',
  './js/views/pc-xplay.js',
  './js/views/pe-capacity.js',
  './js/views/pe-cli.js',
  './js/views/pe-dashboard.js',
  './js/views/pe-hardware.js',
  './js/views/pe-health.js',
  './js/views/pe-images.js',
  './js/views/pe-network.js',
  './js/views/pe-protection.js',
  './js/views/pe-reports.js',
  './js/views/pe-settings.js',
  './js/views/pe-storage.js',
  './js/views/pe-vms.js',
  './js/views/scenarios.js',
  './js/views/scenarios-shared.js',
  './js/views/scenarios-store-core.js',
  './js/views/scenarios-store-advanced.js',
  './js/views/scenarios-store-operations.js',
  './js/views/scenarios-ticket.js',
  './js/views/scenarios-nca.js',
  './js/views/scenarios-cloud.js',
  './js/views/ticket-lab.js',
  './js/views/service-pages.js',
  './js/views/track-picker.js',
  './js/views/track-overview.js',
  './js/views/lesson-reader.js',
  './js/views/practice.js',
  './js/views/flashcards.js',
  './js/views/search.js',
  './js/study-content.js',
  './js/views/us-analytics.js',
  './js/views/us-files.js',
  './js/views/us-objects.js',
  './js/views/us-volumes.js'
];

// Install: cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
      .catch((err) => console.error('[SW] install failed', err))
  );
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
      .catch((err) => console.error('[SW] activation failed', err))
  );
});

// Fetch: cache-first for static assets, network-first for all else
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) {
        // Return cached, but revalidate in background
        fetch(request)  // guardrails-allow PREVENT-026: same-origin GET only (asserted above); a service worker fetches requests by design
          .then(response => {
            if (response.ok) {
              caches.open(CACHE_NAME)
              .then(cache => cache.put(request, response))
              .catch(() => {}); // a failed cache write must not break the cached response
            }
          })
          .catch(() => {}); // Offline — keep cached
        return cached;
      }

      // Not in cache — fetch from network
      return fetch(request)  // guardrails-allow PREVENT-026: same-origin GET only (asserted above); a service worker fetches requests by design
        .then(response => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, responseToCache))
            .catch(() => {}); // a failed cache write must not break the network response
          return response;
        })
        .catch(() => {
          // Network failed — return offline placeholder
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
        });
    })
      .catch(() => new Response('Offline', { status: 503, statusText: 'Service Unavailable' }))
  );
});
