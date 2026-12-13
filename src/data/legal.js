/*
  Privacy notice and terms of use, in plain language. They describe what the site actually does (checked in the
  December 2026 audit: no cookies, no analytics, no third-party code on any page; the contact form is the only
  place personal data is collected). They make no claim of legal compliance. Update `updated` with any change.
*/
import { EMAIL } from './profile.js';

export const updated = '13 December 2026';

export const business = {
  name: 'Tanishq Aryan',
  form: 'Sole proprietor, working under my own name',
  place: 'Gurugram, Haryana, India',
  email: EMAIL,
};

export const privacy = {
  title: 'Privacy notice',
  intro: 'What this site collects, why, and what you can ask me to do with it.',
  sections: [
    {
      h: 'Who I am',
      p: [`This site is the portfolio of ${business.name}, a sole proprietor based in ${business.place}. For anything about your data, email ${EMAIL}.`],
    },
    {
      h: 'What I collect',
      p: [
        'Only what you type into the contact form: your name, your email address and the topic, plus a budget range, a timeline and a message if you add them. If you came from a work sample, the form also notes which sample.',
        'I don’t collect anything else about you.',
      ],
    },
    {
      h: 'Why',
      p: ['To read your message and reply to it. I don’t add you to a mailing list, send newsletters or marketing emails, or sell or share your details.'],
    },
    {
      h: 'How your message reaches me',
      p: ['The form is sent through FormSubmit (formsubmit.co), a form-forwarding service, which emails it to my inbox. FormSubmit is a separate service with its own privacy terms.'],
    },
    {
      h: 'How long I keep it',
      p: ['I keep enquiries in my email while we are in touch about them, and delete them when you ask me to.'],
    },
    {
      h: 'No cookies, no tracking',
      p: [
        'This site sets no cookies and runs no analytics, advertising or social-media code.',
        'If you press “Dark theme” or “Reduce motion”, that choice is saved in your own browser so it is remembered next time. The home page also remembers where you scrolled to, for this visit only, so the back button returns you there. None of this leaves your device, and clearing your browser’s site data removes it.',
        'Like any web host, Netlify, which serves this site, processes technical data such as IP addresses to deliver pages and keep the service secure.',
      ],
    },
    {
      h: 'What you can ask',
      p: [`You can ask me what I hold about you, to correct it, or to delete it. Email ${EMAIL} and I will reply within 30 days.`],
    },
    {
      h: 'Children',
      p: ['The contact form is meant for adults. If you are under 18, please don’t send personal details; ask a parent or guardian to get in touch instead.'],
    },
    {
      h: 'Changes',
      p: ['If this notice changes, the date at the top changes with it.'],
    },
  ],
};

export const terms = {
  title: 'Terms of use',
  intro: 'The ground rules for this site, who runs it, and the credits for what it is built with.',
  sections: [
    {
      h: 'Who runs this site',
      p: [`${business.name}. ${business.form}. Based in ${business.place}. Email: ${EMAIL}.`],
    },
    {
      h: 'The work shown here',
      p: [
        'Case studies describe real projects, and their figures link to where they come from.',
        'The product prototypes (Relay, Resolve and CarePath) are design concepts with made-up data. They are not live services: please don’t enter real personal or payment details into them.',
        'Work samples marked “Sample” are made to show a format; the brands, names and figures in them are invented.',
      ],
    },
    {
      h: 'Using the content',
      p: ['Text, designs, drawings and code on this site are © Tanishq Aryan unless marked otherwise. You are welcome to link to any page and to quote short parts with credit. Please ask before reusing anything else.'],
    },
    {
      h: 'No payments on this site',
      p: ['This site does not sell anything or take payments. Any paid work is agreed in writing first, with its own scope, price and terms, including anything about refunds.'],
    },
    {
      h: 'Links and accuracy',
      p: ['Links to other sites are there for reference; I don’t control their content. I keep this site accurate and up to date, but I can’t promise it is free of errors.'],
    },
    {
      h: 'Credits and licences',
      p: [
        'Type: Archivo, Newsreader, IBM Plex Mono and Barlow, used under the SIL Open Font License 1.1.',
        'Code: React, React Router, three.js, React Three Fiber, Vite and Tailwind CSS, used under the MIT License.',
        'Drawings, 3D scenes and motion are made in code for this site. There are no stock or AI-generated images. Screenshots show my own work, profiles and results.',
      ],
    },
  ],
};
