/*
  The few sample facts the home page needs (how many samples each service has, and a sample's title for the contact
  form), kept apart from samples.js so the full sample content loads only on the services and sample pages.
  samples-index.test.js checks that this list matches samples.js.
*/
export const sampleIndex = [
  { id: 'tournament-ruleset', service: 'events', title: 'Tournament ruleset' },
  { id: 'tournament-bracket', service: 'events', title: 'Top 8 bracket' },
  { id: 'meetup-registration', service: 'events', title: 'Registration and attendee messages' },
  { id: 'meetup-run-of-show', service: 'events', title: 'Run of show' },
  { id: 'creator-media-kit', service: 'creators', title: 'Creator media kit' },
  { id: 'brand-pitch-email', service: 'creators', title: 'Brand pitch email' },
  { id: 'campaign-brief', service: 'creators', title: 'Campaign brief' },
  { id: 'deliverables-tracker', service: 'creators', title: 'Deliverables tracker' },
  { id: 'reel-script', service: 'content', title: 'Reel script' },
  { id: 'reel-storyboard', service: 'content', title: 'Storyboard' },
  { id: 'posting-plan', service: 'content', title: 'Two-week posting plan' },
  { id: 'subtitles', service: 'content', title: 'Subtitles' },
  { id: 'campaign-plan', service: 'marketing', title: 'Festive campaign plan' },
  { id: 'social-audit', service: 'marketing', title: 'Social media audit' },
  { id: 'customer-journey', service: 'marketing', title: 'Customer journey map' },
  { id: 'brew-guide-lead-magnet', service: 'marketing', title: 'Lead magnet' },
  { id: 'six-pillar-model', service: 'research', title: 'Six-pillar model' },
  { id: 'dissertation-at-a-glance', service: 'research', title: 'Dissertation at a glance' },
  { id: 'operating-model', service: 'research', title: 'Operating model for a new organisation' },
  { id: 'one-page-summary', service: 'research', title: 'One-page summary' },
  { id: 'onboarding-checklist', service: 'business', title: 'Client onboarding checklist' },
  { id: 'launch-project-plan', service: 'business', title: 'Six-week project plan' },
  { id: 'weekly-status-update', service: 'business', title: 'Weekly status update' },
  { id: 'order-process-map', service: 'business', title: 'Process map' },
  { id: 'ai-enquiry-workflow', service: 'business', title: 'AI-assisted enquiry replies' },
  { id: 'event-poster', service: 'brand', title: 'Event poster' },
  { id: 'launch-social-posts', service: 'brand', title: 'Launch posts' },
  { id: 'lunch-menu', service: 'brand', title: 'Lunch menu' },
];

export const sampleCount = (serviceId) => sampleIndex.filter((s) => s.service === serviceId).length;
export const sampleTitle = (id) => sampleIndex.find((s) => s.id === id) ?? null;
