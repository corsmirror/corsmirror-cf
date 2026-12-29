import { CORS_HEADERS } from '../functions/constants';
import { onRequest, onRequestOptions } from '../functions/v1';

const createContext = (url: string): Parameters<typeof onRequest>[0] => {
  return {
    request: new Request(url),
    functionPath: '',
    waitUntil: () => undefined,
    passThroughOnException: () => undefined,
    next: () => Promise.resolve(new Response()),
    env: { ASSETS: { fetch } },
    params: {},
    data: {},
  };
};

const request = (query: string) =>
  onRequest(createContext(`https://corsmirror.com/v1${query}`));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('onRequest', () => {
  it('returns 400 when the url query parameter is missing', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);

    const response = await request('');

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('Invalid URL string.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 400 when the url query parameter is invalid', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);

    const response = await request('?url=not-a-url');

    expect(response.status).toBe(400);
    expect(await response.text()).toBe('Invalid URL string.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 403 when the target domain is blocked', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);

    const response = await request(
      `?url=${encodeURIComponent('https://sub.blocked.example.com/path')}`,
    );

    expect(response.status).toBe(403);
    expect(await response.text()).toBe('Domain is blocked.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('proxies the request and adds CORS headers', async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(
        new Response('hello', {
          status: 201,
          headers: {
            'content-type': 'text/plain',
            Vary: 'Accept-Encoding',
          },
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const response = await request(
      `?url=${encodeURIComponent('https://example.com/path?x=1')}`,
    );

    expect(response.status).toBe(201);
    expect(await response.text()).toBe('hello');
    expect(response.headers.get('content-type')).toBe('text/plain');

    for (const header of Object.values(CORS_HEADERS)) {
      expect(response.headers.get(header)).toBe('*');
    }

    expect(response.headers.get('Vary')).toBe('Accept-Encoding, Origin');
    expect(fetchMock).toHaveBeenCalledOnce();

    const forwarded = fetchMock.mock.calls[0]?.[0];
    expect(forwarded).toBeInstanceOf(Request);
    expect((forwarded as Request).url).toBe('https://example.com/path?x=1');
    expect((forwarded as Request).headers.get('Origin')).toBe(
      'https://example.com',
    );
  });
});

describe('onRequestOptions', () => {
  it('returns CORS headers for preflight requests', async () => {
    const response = await onRequestOptions(
      createContext('https://corsmirror.com/v1'),
    );

    expect(response.status).toBe(200);
    for (const header of Object.values(CORS_HEADERS)) {
      expect(response.headers.get(header)).toBe('*');
    }
  });
});
