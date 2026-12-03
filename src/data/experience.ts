/** Work and leadership, newest first. The list on the page is numbered from the oldest. */

export type Job = {
  role: string;
  org: string;
  place: string;
  start: string;
  end: string;
  points: string[];
};

export const experience: Job[] = [
  {
    role: 'Freelance Web Developer',
    org: 'Self-employed · Upwork and direct clients',
    place: 'Puerto Princesa City, Palawan · Remote',
    start: 'November 2025',
    end: 'Present',
    points: [
      "Built and launched Gideon's Photography, a portfolio site a Puerto Princesa photography studio now updates without a developer.",
      'Run each project in three steps: agree on what the site must do, build it with a live preview link, then launch it on the client’s domain and show them how to update it.',
      'Offer websites, AI workflow automation and advertising to local businesses and to remote clients on Upwork.',
    ],
  },
  {
    role: 'Student Organization Chairman',
    org: '[TODO: organization name]',
    place: '[TODO: school or place]',
    start: '[TODO: start year]',
    end: '[TODO: end year]',
    points: ['Led projects, communicated with the team and met deadlines.'],
  },
];
