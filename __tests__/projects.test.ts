import { createClient } from '@vercel/edge-config';
import { DEFAULT_PROJECTS, getProjects } from '../lib/projects';

jest.mock('@vercel/edge-config', () => ({ createClient: jest.fn() }));
const read = jest.fn();
const originalConnection = process.env.EDGE_CONFIG;

beforeEach(() => {
  jest.clearAllMocks();
  read.mockReset();
  process.env.EDGE_CONFIG = 'test-connection';
  jest.mocked(createClient).mockReturnValue({ get: read } as unknown as ReturnType<typeof createClient>);
});

afterAll(() => {
  if (originalConnection === undefined) delete process.env.EDGE_CONFIG;
  else process.env.EDGE_CONFIG = originalConnection;
});

it('reads current cards on each request, preserving remote order and edits', async () => {
  const remote = { ...DEFAULT_PROJECTS[0], title: 'An independently added project', thumbnail: 'https://new-cdn.example/card.png' };
  read.mockResolvedValueOnce([remote, DEFAULT_PROJECTS[1]])
    .mockResolvedValueOnce([{ ...remote, title: 'Edited without a deployment' }]);
  expect(await getProjects()).toEqual([remote, DEFAULT_PROJECTS[1]]);
  expect((await getProjects()).map(p => p.title)).toEqual(['Edited without a deployment']);
  expect(createClient).toHaveBeenCalledWith('test-connection', { cache: 'no-store' });
  expect(read).toHaveBeenCalledWith('projects');
  expect(read).toHaveBeenCalledTimes(2);
});

it('respects an empty or entirely disabled list instead of restoring fallback cards', async () => {
  read.mockResolvedValueOnce([]).mockResolvedValueOnce(DEFAULT_PROJECTS.map(p => ({ ...p, enabled: false })));
  expect(await getProjects()).toEqual([]);
  expect(await getProjects()).toEqual([]);
});

it('supports the previous url/tag fields and supplies presentation defaults', async () => {
  read.mockResolvedValue([{ title: 'Concept', thumbnail: '/concept.png', url: 'https://example.com', tag: 'UI concept' }]);
  expect(await getProjects()).toEqual([{
    title: 'Concept', thumbnail: '/concept.png', description: 'UI concept',
    bodyUrl: 'https://example.com', actionUrl: 'https://example.com',
    tone: 'dark', action: 'link', actionIcon: 'open',
  }]);
});

it('parses project tags and labeled links while rejecting unsafe link data', async () => {
  const project = {
    title: 'Audio project',
    thumbnail: '/audio.png',
    description: 'Audio presets',
    bodyUrl: 'https://github.com/example/audio',
    actionUrl: '',
    tags: ['Audio', 'EQ'],
    links: [
      { label: 'Download', url: 'https://example.com/download', primary: true },
      { label: 'GitHub', url: 'https://github.com/example/audio', icon: 'github' },
      { label: 'Preview', url: 'https://example.com/preview', icon: 'open' },
    ],
  };
  read.mockResolvedValue([
    project,
    { ...project, title: 'Unsafe link', links: [{ label: 'Download', url: 'javascript:alert(1)' }] },
    { ...project, title: 'Malformed tags', tags: 'Audio' },
  ]);
  expect(await getProjects()).toEqual([{
    title: 'Audio project',
    thumbnail: '/audio.png',
    description: 'Audio presets',
    tags: ['Audio', 'EQ'],
    links: [
      { label: 'Download', url: 'https://example.com/download', primary: true },
      { label: 'GitHub', url: 'https://github.com/example/audio', icon: 'github' },
      { label: 'Preview', url: 'https://example.com/preview', icon: 'open' },
    ],
    bodyUrl: 'https://github.com/example/audio',
    tone: 'dark',
    action: 'link',
    actionIcon: 'open',
  }]);
});

it('skips malformed cards and unsafe links without losing valid cards', async () => {
  const thisWebsite = DEFAULT_PROJECTS.find(({ title }) => title === 'This website')!;
  read.mockResolvedValue([
    null, { ...DEFAULT_PROJECTS[0], thumbnail: 'javascript:alert(1)' },
    { ...DEFAULT_PROJECTS[0], actionUrl: '//evil.example' },
    { ...DEFAULT_PROJECTS[0], tone: 'invalid' },
    { ...DEFAULT_PROJECTS[0], actionIcon: 'unknown' },
    thisWebsite,
  ]);
  expect(await getProjects()).toEqual([thisWebsite]);
});

it('uses a GitHub icon for the Equalizer314 Get the app action', async () => {
  read.mockResolvedValue([{
    title: 'Equalizer314 Setup',
    thumbnail: '/images/home/projects/blur-widget-card.png',
    description: 'Equalizer setup',
    links: [
      { label: 'Download portal', url: 'https://burnomus14.github.io/Equalizer314-Setup/', primary: true },
      { label: 'Get the app', url: 'https://github.com/bearinmindcat/Equalizer314/releases' },
    ],
  }]);

  expect((await getProjects())[0].links).toEqual([
    { label: 'Download portal', url: 'https://burnomus14.github.io/Equalizer314-Setup/', primary: true, icon: 'download' },
    { label: 'Get the app', url: 'https://github.com/bearinmindcat/Equalizer314/releases', icon: 'github' },
  ]);
});

it('includes the ISP installation management project with preview and GitHub links', async () => {
  delete process.env.EDGE_CONFIG;

  const project = DEFAULT_PROJECTS.find(({ title }) => title === 'ISP Installation Management');
  expect(project).toMatchObject({
    thumbnail: 'https://res.cloudinary.com/wh0fhd8h/image/upload/v1795649334/images/home/projects/twidget-card.png',
    actionUrl: 'https://burnomus14.github.io/ISP-INSTALLATION-MANAGEMENT-DEMO/',
    bodyUrl: 'https://github.com/Burnomus14/ISP-INSTALLATION-MANAGEMENT-DEMO',
  });
  expect(project?.links).toEqual([
    {
      label: 'Preview',
      url: 'https://burnomus14.github.io/ISP-INSTALLATION-MANAGEMENT-DEMO/',
      primary: true,
      icon: 'open',
    },
    {
      label: 'GitHub',
      url: 'https://github.com/Burnomus14/ISP-INSTALLATION-MANAGEMENT-DEMO',
      icon: 'github',
    },
  ]);

  process.env.EDGE_CONFIG = 'test-connection';
});

it('places ISP third and includes Farm Machinery preview and GitHub actions', () => {
  expect(DEFAULT_PROJECTS.map(({ title }) => title)).toEqual([
    'The Collection',
    'Equalizer314 Setup',
    'ISP Installation Management',
    'Farm Machinery Infographics',
    'This website',
  ]);

  const farm = DEFAULT_PROJECTS.find(({ title }) => title === 'Farm Machinery Infographics');
  expect(farm).toMatchObject({
    thumbnail: '/images/home/projects/farm-machinery-promo.svg',
    bodyUrl: 'https://github.com/Burnomus14/farm-machinery-infographics',
    actionUrl: 'https://github.com/Burnomus14/farm-machinery-infographics',
  });
  expect(farm?.links).toEqual([
    {
      label: 'Preview',
      url: 'https://burnomus14.github.io/farm-machinery-infographics/',
      icon: 'open',
    },
    {
      label: 'GitHub',
      url: 'https://github.com/Burnomus14/farm-machinery-infographics',
      icon: 'github',
    },
  ]);
});

it('keeps the stock This website action but clears its preview links', async () => {
  const thisWebsite = DEFAULT_PROJECTS.find(({ title }) => title === 'This website')!;
  read.mockResolvedValue([{
    ...thisWebsite,
    action: 'link',
    bodyUrl: 'https://example.com',
    actionUrl: 'https://example.com/preview',
    links: [{ label: 'Preview', url: 'https://example.com/preview', primary: true }],
  }]);

  expect(await getProjects()).toEqual([{
    title: thisWebsite.title,
    thumbnail: thisWebsite.thumbnail,
    description: thisWebsite.description,
    tone: thisWebsite.tone,
    action: 'copy-current-url',
    actionIcon: 'link',
  }]);
});

it('uses the offline fallback for absent, unavailable or non-array configuration', async () => {
  delete process.env.EDGE_CONFIG;
  expect(await getProjects()).toEqual(DEFAULT_PROJECTS);
  expect(createClient).not.toHaveBeenCalled();
  process.env.EDGE_CONFIG = 'test-connection';
  read.mockRejectedValueOnce(new Error('Unavailable')).mockResolvedValueOnce(undefined).mockResolvedValueOnce({});
  expect(await getProjects()).toEqual(DEFAULT_PROJECTS);
  expect(await getProjects()).toEqual(DEFAULT_PROJECTS);
  expect(await getProjects()).toEqual(DEFAULT_PROJECTS);
});
