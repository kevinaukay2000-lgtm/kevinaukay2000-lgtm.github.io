/** What you offer and how a project runs. Keep it to three services and three steps. */

export type ServiceIcon = 'layout' | 'workflow' | 'megaphone';

export const servicesTitle = 'One person for your website, your automations and your ads.';

export const services: { icon: ServiceIcon; title: string; text: string }[] = [
  {
    icon: 'layout',
    title: 'Websites & web apps',
    text: 'Fast sites and simple systems you update yourself: portfolios, admin pages, records, and apps for web and Android.',
  },
  {
    icon: 'workflow',
    title: 'AI workflow automation',
    text: 'Connect the tools you already use and let AI handle the repetitive work, like sorting inquiries, drafting replies and building reports. Bookings run on their own too: clients pick a time, and confirmations and reminders go out automatically.',
  },
  {
    icon: 'megaphone',
    title: 'Advertising',
    text: 'Ad graphics and short videos that stop the scroll, and campaigns that send the right people to your site.',
  },
];

export const process = [
  {
    title: 'Understand',
    text: 'We agree on the goal: more inquiries, less manual work, or more reach.',
  },
  {
    title: 'Build',
    text: 'I design and build it, with a preview link so you see progress as it happens.',
  },
  {
    title: 'Launch & hand over',
    text: 'I put it live and show you how to run it yourself.',
  },
];
