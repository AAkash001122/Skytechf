import { siGithub, siIndeed, siUpwork } from 'simple-icons';

// Your work platforms, shown in the admin panel. Edit the links here.
export const platforms = [
  {
    id: 'upwork',
    name: 'Upwork',
    tagline: 'Freelance jobs, proposals and client messages',
    color: '#14A800',
    icon: siUpwork,
    url: 'https://www.upwork.com/freelancers/~01e5aeff485ebc469e',
    action: 'Open my profile',
    links: [
      { label: 'Messages', url: 'https://www.upwork.com/ab/messages/' },
      { label: 'Notifications', url: 'https://www.upwork.com/ab/notifications/' },
      { label: 'Find work', url: 'https://www.upwork.com/nx/find-work/' },
      { label: 'My proposals', url: 'https://www.upwork.com/nx/proposals/' },
    ],
  },
  {
    id: 'indeed',
    name: 'Indeed',
    tagline: 'Job search, applications and employer messages',
    color: '#2F6BFF',
    icon: siIndeed,
    url: 'https://in.indeed.com/?r=us',
    action: 'Open Indeed',
    links: [
      { label: 'My profile', url: 'https://profile.indeed.com/' },
      { label: 'My jobs', url: 'https://myjobs.indeed.com/' },
      { label: 'Messages', url: 'https://messages.indeed.com/' },
    ],
  },
  {
    id: 'naukri',
    name: 'Naukri',
    tagline: 'Jobs, recruiter messages and applications',
    color: '#275DF5',
    icon: { text: 'N' }, // no official logo file, so letters are used
    url: 'https://www.naukri.com/mnjuser/profile',
    action: 'Open my profile',
    links: [
      { label: 'Home', url: 'https://www.naukri.com/mnjuser/homepage' },
      { label: 'Recommended jobs', url: 'https://www.naukri.com/mnjuser/recommendedjobs' },
      { label: 'Inbox', url: 'https://www.naukri.com/mnjuser/inbox' },
    ],
  },
  {
    id: 'apna',
    name: 'Apna',
    tagline: 'Job search, hiring and professional network',
    color: '#7B4DE0',
    icon: { text: 'a' },
    url: 'https://apna.co/profile',
    action: 'Open my profile',
    links: [{ label: 'Jobs', url: 'https://apna.co/jobs' }],
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    tagline: 'Network, messages and job applications',
    color: '#0A66C2',
    icon: { text: 'in' },
    url: 'https://www.linkedin.com/in/me/', // LinkedIn redirects this to the signed-in profile
    action: 'Open my profile',
    links: [
      { label: 'Messages', url: 'https://www.linkedin.com/messaging/' },
      { label: 'Notifications', url: 'https://www.linkedin.com/notifications/' },
      { label: 'Jobs', url: 'https://www.linkedin.com/jobs/' },
      { label: 'My network', url: 'https://www.linkedin.com/mynetwork/' },
    ],
  },
  {
    id: 'workindia',
    name: 'WorkIndia',
    tagline: 'Jobs and hiring across India',
    color: '#0F9D8A',
    icon: { text: 'WI' },
    url: 'https://www.workindia.in/',
    action: 'Open WorkIndia',
    links: [],
  },
  {
    id: 'github',
    name: 'GitHub',
    tagline: 'Code, repositories and notifications',
    color: '#8B5CF6',
    icon: siGithub,
    url: 'https://github.com/AAkash001122',
    action: 'Open my profile',
    links: [
      { label: 'Notifications', url: 'https://github.com/notifications' },
      { label: 'Repositories', url: 'https://github.com/AAkash001122?tab=repositories' },
      { label: 'Pull requests', url: 'https://github.com/pulls' },
      { label: 'Issues', url: 'https://github.com/issues' },
    ],
  },
];

/** Platforms whose activity is read from Gmail (GitHub has its own API). */
export const mailPlatforms = platforms.filter((p) => p.id !== 'github');
