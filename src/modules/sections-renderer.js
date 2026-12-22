import { PORTFOLIO_DATA } from '../data/portfolio.js';
import { PROJECTS_META, projects } from '../data/projects.js';
import { CODING_PROFILES, CODING_PROFILES_META } from '../data/codingStats.js';
import { getIcon } from './icons.js';
import { buildActivityHeatmapSvg } from './coding-stats.js';

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (ch) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[ch];
  });
}

function formatNumber(n) {
  return typeof n === 'number' && Number.isFinite(n)
    ? n.toLocaleString('en-US')
    : '';
}

function sanitizeUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:)/i.test(raw)) return raw;
  return '';
}

function renderStatTile(label, value, tone = '') {
  if (value === null || value === undefined || value === '') return '';
  const display = typeof value === 'number' ? formatNumber(value) : escapeHtml(value);
  return `
    <div class="stat-tile ${tone ? `tone-${tone}` : ''}">
      <span class="stat-value">${display}</span>
      <span class="stat-label">${escapeHtml(label)}</span>
    </div>
  `;
}

/**
 * Renders the About Me environment from `PORTFOLIO_DATA.about`.
 * Empty optional academic fields (collegeName, graduationYear, cgpa, resumeUrl)
 * are strictly omitted from public view.
 */
export function renderAboutSection() {
  const root = document.getElementById('about-section-content');
  if (!root) return;

  const { eyebrow, heading, leadQuote, paragraphs, academic } = PORTFOLIO_DATA.about;

  const academicRows = [
    { label: 'Status', value: academic.status },
    { label: 'Degree', value: academic.degree },
    { label: 'Branch', value: academic.branch },
    { label: 'Specialization', value: academic.specialization },
    { label: 'College', value: academic.collegeName },
    { label: 'Graduation', value: academic.graduationYear },
    { label: 'CGPA', value: academic.cgpa },
  ].filter((row) => String(row.value ?? '').trim().length > 0);

  const resumeUrl = sanitizeUrl(academic.resumeUrl) || (academic.resumeUrl?.startsWith('/') ? academic.resumeUrl : '');

  root.innerHTML = `
    <div class="about-layout">
      <div class="sculptural-pillar about-quote-card">
        <div class="section-eyebrow">${escapeHtml(eyebrow)}</div>
        <h2 class="section-heading about-heading">${escapeHtml(heading)}</h2>
        <blockquote class="pillar-quote">${escapeHtml(leadQuote)}</blockquote>
        <div class="pillar-attribution">
          <span class="attribution-dot" aria-hidden="true"></span>
          <span>${escapeHtml(PORTFOLIO_DATA.identity.fullName)}</span>
        </div>
      </div>

      <div class="about-details-col">
        <div class="about-narrative-card">
          ${paragraphs.map((p) => `<p class="about-paragraph">${escapeHtml(p)}</p>`).join('')}
        </div>

        <div class="academic-card" aria-label="Academic details">
          <div class="academic-card-header">
            <span class="academic-kicker">Academic Profile</span>
            ${
              resumeUrl
                ? `<a class="inline-resume-link" href="${escapeHtml(resumeUrl)}" target="_blank" rel="noopener noreferrer">
                    <span>Resume</span>
                    <span class="icon-xs">${getIcon('external')}</span>
                  </a>`
                : ''
            }
          </div>
          <dl class="academic-grid">
            ${academicRows
              .map(
                (row) => `
                  <div class="academic-item">
                    <dt>${escapeHtml(row.label)}</dt>
                    <dd>${escapeHtml(row.value)}</dd>
                  </div>
                `
              )
              .join('')}
          </dl>
        </div>
      </div>
    </div>
  `;
}

/**
 * Renders the Technical Skills environment with ONLY the confirmed technologies.
 * Zero fake percentages, zero progress bars, zero unconfirmed frameworks.
 */
export function renderSkillsSection() {
  const root = document.getElementById('skills-section-content');
  if (!root) return;

  const { eyebrow, heading, subtitle, categories } = PORTFOLIO_DATA.skills;
  const totalCount = categories.reduce((sum, cat) => sum + cat.items.length, 0);

  root.innerHTML = `
    <div class="panel-inner-stack">
      <div class="section-editorial-header">
        <div>
          <div class="section-eyebrow">${escapeHtml(eyebrow)}</div>
          <h2 class="section-heading">${escapeHtml(heading)}</h2>
          <p class="section-subtitle">${escapeHtml(subtitle)}</p>
        </div>
        <div class="section-counter" aria-hidden="true">${String(totalCount).padStart(2, '0')} / CORE</div>
      </div>

      <div class="skills-categories-grid">
        ${categories
          .map(
            (cat) => `
              <article class="skill-category-card">
                <div class="skill-category-header">
                  <span class="doctrine-number">${escapeHtml(cat.index)} / CATEGORY</span>
                  <h3 class="skill-category-title">${escapeHtml(cat.title)}</h3>
                </div>
                <ul class="skill-items-list" aria-label="${escapeHtml(cat.title)}">
                  ${cat.items
                    .map(
                      (item) => `
                        <li class="skill-item-tile">
                          <span class="skill-icon-box" aria-hidden="true">${getIcon(item.icon)}</span>
                          <div class="skill-item-text">
                            <span class="skill-item-name">${escapeHtml(item.name)}</span>
                            ${item.note ? `<span class="skill-item-note">${escapeHtml(item.note)}</span>` : ''}
                          </div>
                        </li>
                      `
                    )
                    .join('')}
                </ul>
              </article>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

/**
 * Renders the Coding Profiles & Statistics shell with loading/manual states.
 */
export function renderCodingProfilesShell() {
  const root = document.getElementById('profiles-section-content');
  if (!root) return;

  root.innerHTML = `
    <div class="panel-inner-stack">
      <div class="section-editorial-header">
        <div>
          <div class="section-eyebrow">${escapeHtml(CODING_PROFILES_META.eyebrow)}</div>
          <h2 class="section-heading">${escapeHtml(CODING_PROFILES_META.heading)}</h2>
          <p class="section-subtitle">${escapeHtml(CODING_PROFILES_META.subtitle)}</p>
        </div>
        <button type="button" class="hud-btn profiles-refresh-btn" id="refresh-stats-btn" title="Refresh public coding statistics">
          <span class="icon-xs">${getIcon('refresh')}</span>
          <span>Refresh Stats</span>
        </button>
      </div>

      <div class="profiles-grid" id="profiles-grid">
        ${CODING_PROFILES.map((profile) => renderProfileCard(profile, { status: profile.source === 'manual' ? 'manual' : 'loading', stats: profile.manualStats })).join('')}
      </div>
    </div>
  `;
}

export function updateProfileCard(profile, payload) {
  const el = document.getElementById(`profile-card-${profile.id}`);
  if (!el) return;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderProfileCard(profile, payload).trim();
  const next = wrapper.firstElementChild;
  if (next) el.replaceWith(next);
}

function renderProfileCard(profile, payload) {
  const { status, stats = {}, cached } = payload;
  const safeUrl = sanitizeUrl(profile.url);

  let statusLabel = '';
  let statusClass = '';
  if (status === 'loading') {
    statusLabel = 'Fetching live data…';
    statusClass = 'status-loading';
  } else if (status === 'live') {
    statusLabel = cached ? 'Cached snapshot' : 'Live snapshot';
    statusClass = 'status-live';
  } else if (status === 'stale') {
    statusLabel = 'Last saved snapshot';
    statusClass = 'status-stale';
  } else if (status === 'manual') {
    statusLabel = 'Profile linked';
    statusClass = 'status-manual';
  } else {
    statusLabel = 'Live stats unavailable';
    statusClass = 'status-offline';
  }

  let bodyHtml = '';

  if (status === 'loading') {
    bodyHtml = `
      <div class="profile-skeleton-grid" aria-label="Loading ${escapeHtml(profile.name)} statistics">
        <div class="skeleton-tile"></div>
        <div class="skeleton-tile"></div>
        <div class="skeleton-tile"></div>
      </div>
    `;
  } else if (profile.id === 'leetcode') {
    const tiles = [
      renderStatTile('Total Solved', stats.totalSolved, 'primary'),
      renderStatTile('Easy', stats.easySolved, 'sky'),
      renderStatTile('Medium', stats.mediumSolved, 'blue'),
      renderStatTile('Hard', stats.hardSolved, 'pink'),
      renderStatTile('Contest Rating', stats.contestRating),
      renderStatTile('Ranking', stats.ranking ? `#${formatNumber(stats.ranking)}` : null),
      renderStatTile('Max Streak', stats.streak ? `${formatNumber(stats.streak)}d` : null),
      renderStatTile('Active Days', stats.totalActiveDays),
    ].filter(Boolean);

    const badgeRow =
      Array.isArray(stats.badges) && stats.badges.length > 0
        ? `<div class="profile-badges-row">${stats.badges
            .map((b) => `<span class="mini-badge">${escapeHtml(b.name)}</span>`)
            .join('')}</div>`
        : '';

    const heatmap = buildActivityHeatmapSvg(stats.heatmap, 'LeetCode recent activity heatmap', 'blue');

    bodyHtml = tiles.length > 0
      ? `<div class="stats-tile-grid cols-4">${tiles.join('')}</div>${badgeRow}${heatmap}`
      : `<p class="profile-fallback-note">Live statistics are temporarily unavailable. Visit the profile directly to view current progress.</p>`;
  } else if (profile.id === 'codechef') {
    const tiles = [
      renderStatTile('Current Rating', stats.currentRating, 'primary'),
      renderStatTile('Highest Rating', stats.highestRating),
      renderStatTile('Stars', stats.stars, 'pink'),
      renderStatTile('Contests', stats.contestsParticipated),
      renderStatTile('Global Rank', stats.globalRank ? `#${formatNumber(stats.globalRank)}` : null),
      renderStatTile('Country Rank', stats.countryRank ? `#${formatNumber(stats.countryRank)}` : null),
      renderStatTile('Problems Solved', stats.problemsSolved, 'sky'),
    ].filter(Boolean);

    const heatmap = buildActivityHeatmapSvg(stats.heatmap, 'CodeChef recent activity heatmap', 'pink');

    bodyHtml = tiles.length > 0
      ? `<div class="stats-tile-grid cols-3">${tiles.join('')}</div>${heatmap}`
      : `<p class="profile-fallback-note">Live statistics are temporarily unavailable. Visit the profile directly to view current ratings and contests.</p>`;
  } else if (profile.id === 'github') {
    const tiles = [
      renderStatTile('Public Repos', stats.publicRepos, 'primary'),
      renderStatTile('Last Year Contribs', stats.contributionsLastYear, 'sky'),
      renderStatTile('Followers', stats.followers),
    ].filter(Boolean);

    const heatmap = buildActivityHeatmapSvg(stats.heatmap, 'GitHub contribution graph', 'ink');

    bodyHtml = tiles.length > 0
      ? `<div class="stats-tile-grid cols-3">${tiles.join('')}</div>${heatmap}`
      : `<p class="profile-fallback-note">GitHub activity is temporarily unavailable. Visit the profile directly to browse repositories.</p>`;
  } else if (profile.id === 'codolio') {
    const tiles = [
      renderStatTile('Total Solved', stats.totalSolved, 'primary'),
      renderStatTile('Active Days', stats.activeDays, 'sky'),
      renderStatTile('Max Streak', stats.maxStreak ? `${formatNumber(stats.maxStreak)}d` : null),
      renderStatTile('Platforms', stats.platformsTracked),
    ].filter(Boolean);

    bodyHtml =
      tiles.length > 0
        ? `<div class="stats-tile-grid cols-2">${tiles.join('')}</div>${
            stats.note ? `<p class="profile-fallback-note">${escapeHtml(stats.note)}</p>` : ''
          }`
        : `
          <div class="profile-manual-card">
            <p class="profile-fallback-note">
              Codolio consolidates cross-platform problem-solving activity. Because Codolio does not provide a public unauthenticated API, verified totals are not auto-fetched or estimated.
            </p>
            <div class="profile-handle-callout">
              <span>Handle</span>
              <strong>@${escapeHtml(profile.username)}</strong>
            </div>
          </div>
        `;
  }

  return `
    <article class="profile-card accent-${escapeHtml(profile.accent)}" id="profile-card-${escapeHtml(profile.id)}">
      <div class="profile-card-top">
        <div class="profile-identity">
          <span class="profile-icon-box" aria-hidden="true">${getIcon(profile.icon)}</span>
          <div>
            <h3 class="profile-name">${escapeHtml(profile.name)}</h3>
            <span class="profile-username">@${escapeHtml(profile.username)}</span>
          </div>
        </div>
        <span class="profile-status-pill ${statusClass}">${escapeHtml(statusLabel)}</span>
      </div>

      <div class="profile-card-body">
        ${bodyHtml}
      </div>

      <div class="profile-card-footer">
        <span class="profile-source-note">${escapeHtml(profile.apiNote)}</span>
        ${
          safeUrl
            ? `<a class="profile-view-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" aria-label="View ${escapeHtml(profile.name)} profile for ${escapeHtml(profile.username)}">
                <span>View Profile</span>
                <span class="icon-xs">${getIcon('external')}</span>
              </a>`
            : ''
        }
      </div>
    </article>
  `;
}

/**
 * Renders Projects dynamically from `src/data/projects.js`.
 * - Unpublished entries (`published: false`) are hidden.
 * - Missing `githubUrl` / `liveUrl` hide their respective buttons (no href="#").
 * - When zero published projects exist, shows a minimal "Projects coming soon"
 *   state linking directly to Anushka's GitHub profile.
 */
export function renderProjectsSection(onOpenDetails) {
  const root = document.getElementById('projects-section-content');
  if (!root) return;

  const publishedProjects = projects.filter(
    (p) => p && p.published === true && String(p.title ?? '').trim().length > 0
  );

  if (publishedProjects.length === 0) {
    const ghUrl = sanitizeUrl(PROJECTS_META.githubProfileUrl);
    root.innerHTML = `
      <div class="panel-inner-stack">
        <div class="section-editorial-header">
          <div>
            <div class="section-eyebrow">${escapeHtml(PROJECTS_META.eyebrow)}</div>
            <h2 class="section-heading">${escapeHtml(PROJECTS_META.heading)}</h2>
            <p class="section-subtitle">${escapeHtml(PROJECTS_META.subtitle)}</p>
          </div>
          <div class="section-counter" aria-hidden="true">00 / LIVE</div>
        </div>

        <div class="projects-empty-state">
          <div class="projects-empty-icon" aria-hidden="true">${getIcon('folder')}</div>
          <h3 class="projects-empty-title">${escapeHtml(PROJECTS_META.emptyTitle)}</h3>
          <p class="projects-empty-desc">${escapeHtml(PROJECTS_META.emptyDescription)}</p>
          ${
            ghUrl
              ? `<a class="btn-primary" href="${escapeHtml(ghUrl)}" target="_blank" rel="noopener noreferrer">
                  <span class="icon-sm">${getIcon('github')}</span>
                  <span>${escapeHtml(PROJECTS_META.githubProfileLabel)}</span>
                  <span class="icon-xs">${getIcon('external')}</span>
                </a>`
              : ''
          }
        </div>
      </div>
    `;
    return;
  }

  root.innerHTML = `
    <div class="panel-inner-stack">
      <div class="section-editorial-header">
        <div>
          <div class="section-eyebrow">${escapeHtml(PROJECTS_META.eyebrow)}</div>
          <h2 class="section-heading">${escapeHtml(PROJECTS_META.heading)}</h2>
          <p class="section-subtitle">${escapeHtml(PROJECTS_META.subtitle)}</p>
        </div>
        <div class="section-counter" aria-hidden="true">${String(publishedProjects.length).padStart(2, '0')} / WORKS</div>
      </div>

      <div class="works-horizontal-stream projects-grid">
        ${publishedProjects
          .map((proj) => {
            const ghUrl = sanitizeUrl(proj.githubUrl);
            const liveUrl = sanitizeUrl(proj.liveUrl);
            const safeImg = sanitizeUrl(proj.image) || (String(proj.image || '').startsWith('/') ? proj.image : '');
            const techs = Array.isArray(proj.technologies) ? proj.technologies.filter(Boolean) : [];
            const hasDetails = Boolean(String(proj.detailedDescription || '').trim());

            return `
              <article class="work-card project-card ${proj.featured ? 'is-featured' : ''}" data-project-id="${escapeHtml(proj.id)}">
                <div class="card-media-view">
                  ${
                    safeImg
                      ? `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(proj.title)} preview" class="project-thumb-img" loading="lazy">`
                      : `<div class="project-thumb-placeholder" aria-hidden="true">
                          <span class="placeholder-glyph">${escapeHtml(String(proj.title).slice(0, 2).toUpperCase())}</span>
                        </div>`
                  }
                  ${
                    proj.status
                      ? `<div class="card-media-overlay"><span class="card-interactive-pill">${escapeHtml(proj.status)}</span></div>`
                      : ''
                  }
                </div>

                <div class="card-body">
                  <div>
                    ${proj.featured ? '<div class="card-meta-row"><span class="card-domain">Featured Project</span></div>' : ''}
                    <h3 class="card-title">${escapeHtml(proj.title)}</h3>
                    ${proj.description ? `<p class="card-desc">${escapeHtml(proj.description)}</p>` : ''}
                  </div>

                  <div>
                    ${
                      techs.length > 0
                        ? `<div class="card-tags project-tech-row">${techs.map((t) => `<span class="card-tag">${escapeHtml(t)}</span>`).join('')}</div>`
                        : ''
                    }
                    <div class="card-footer project-actions-row">
                      <div class="project-link-group">
                        ${
                          ghUrl
                            ? `<a class="project-action-btn" href="${escapeHtml(ghUrl)}" target="_blank" rel="noopener noreferrer">
                                <span class="icon-xs">${getIcon('github')}</span>
                                <span>View on GitHub</span>
                              </a>`
                            : ''
                        }
                        ${
                          liveUrl
                            ? `<a class="project-action-btn is-primary" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer">
                                <span>Live Demo</span>
                                <span class="icon-xs">${getIcon('external')}</span>
                              </a>`
                            : ''
                        }
                      </div>
                      ${
                        hasDetails
                          ? `<button type="button" class="card-action-icon" data-open-project="${escapeHtml(proj.id)}" aria-label="View details for ${escapeHtml(proj.title)}" title="View details">${getIcon('arrowRight')}</button>`
                          : ''
                      }
                    </div>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    </div>
  `;

  if (typeof onOpenDetails === 'function') {
    root.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-open-project');
        const found = publishedProjects.find((p) => String(p.id) === String(id));
        if (found) onOpenDetails(found);
      });
    });
  }
}

/**
 * Renders the Hobbies & Interests environment (Badminton, Sudoku, Occasional Reading).
 */
export function renderHobbiesSection() {
  const root = document.getElementById('hobbies-section-content');
  if (!root) return;

  const { eyebrow, heading, subtitle, items } = PORTFOLIO_DATA.hobbies;

  root.innerHTML = `
    <div class="panel-inner-stack">
      <div class="section-editorial-header">
        <div>
          <div class="section-eyebrow">${escapeHtml(eyebrow)}</div>
          <h2 class="section-heading">${escapeHtml(heading)}</h2>
          <p class="section-subtitle">${escapeHtml(subtitle)}</p>
        </div>
        <div class="section-counter" aria-hidden="true">${String(items.length).padStart(2, '0')} / OUTSIDE</div>
      </div>

      <div class="hobbies-grid">
        ${items
          .map(
            (hobby) => `
              <article class="hobby-card accent-${escapeHtml(hobby.accent)}">
                <div class="hobby-card-top">
                  <span class="doctrine-number">${escapeHtml(hobby.index)} / INTEREST</span>
                  <span class="hobby-icon-frame" aria-hidden="true">${getIcon(hobby.icon)}</span>
                </div>
                <div class="hobby-card-copy">
                  <h3 class="hobby-title">${escapeHtml(hobby.title)}</h3>
                  <p class="hobby-description">${escapeHtml(hobby.description)}</p>
                </div>
              </article>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

/**
 * Renders the Contact environment while preserving the interactive Guest Signature Pad.
 */
export function renderContactSection() {
  const root = document.getElementById('contact-section-content');
  if (!root) return;

  const { eyebrow, heading, supporting, email, mailtoUrl, linkedinUrl, linkedinLabel, githubUrl, githubLabel } =
    PORTFOLIO_DATA.contact;

  root.innerHTML = `
    <div class="resonance-container">
      <div class="resonance-content">
        <div class="hero-tag">${escapeHtml(eyebrow)}</div>
        <h2 class="resonance-headline">
          ${escapeHtml(heading)}<span class="highlight-dot">.</span>
        </h2>
        <p class="resonance-lead">${escapeHtml(supporting)}</p>

        <div class="contact-email-card">
          <div class="contact-email-meta">
            <span class="contact-email-icon" aria-hidden="true">${getIcon('mail')}</span>
            <div class="contact-email-text">
              <span class="contact-label">Email</span>
              <a href="${escapeHtml(mailtoUrl)}" class="contact-email-link">${escapeHtml(email)}</a>
            </div>
          </div>

          <div class="contact-email-actions">
            <a href="${escapeHtml(mailtoUrl)}" class="btn-primary btn-compact">
              <span class="icon-xs">${getIcon('send')}</span>
              <span>Send Email</span>
            </a>
            <button type="button" class="btn-secondary btn-compact" id="copy-email-btn">
              <span class="icon-xs" data-copy-icon>${getIcon('copy')}</span>
              <span data-copy-label>Copy Email</span>
            </button>
          </div>
          <p class="copy-feedback" id="copy-email-feedback" role="status" aria-live="polite"></p>
        </div>

        <div class="resonance-contact-channels">
          <a href="${escapeHtml(linkedinUrl)}" class="contact-row" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile of Anushka Nagar">
            <span class="contact-row-left">
              <span class="icon-sm" aria-hidden="true">${getIcon('linkedin')}</span>
              <span class="contact-label">LinkedIn</span>
            </span>
            <span class="contact-val">${escapeHtml(linkedinLabel)} ${getIcon('external')}</span>
          </a>

          <a href="${escapeHtml(githubUrl)}" class="contact-row" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile of Anushka Nagar">
            <span class="contact-row-left">
              <span class="icon-sm" aria-hidden="true">${getIcon('github')}</span>
              <span class="contact-label">GitHub</span>
            </span>
            <span class="contact-val">${escapeHtml(githubLabel)} ${getIcon('external')}</span>
          </a>
        </div>

        <button type="button" class="btn-secondary btn-compact" id="btn-return-origin">
          <span class="icon-xs">${getIcon('arrowLeft')}</span>
          <span>Back to Home</span>
        </button>
      </div>

      <!-- Preserved Interactive Guest Signature Pad -->
      <div class="signature-canvas-card">
        <div class="signature-card-header">
          <h3 class="signature-card-title">Leave a Signature</h3>
          <button type="button" class="signature-clear-btn" id="clear-signature-btn">Clear Mark</button>
        </div>

        <div class="guest-pad-container">
          <canvas id="guest-signature-canvas" aria-label="Drawing pad to leave a guest signature"></canvas>
          <div class="guest-pad-hint">Draw your mark here…</div>
        </div>

        <p class="signature-card-note">
          Sketch a quick note on the porcelain canvas before you head off. Just a small interactive touch.
        </p>
      </div>
    </div>
  `;
}
