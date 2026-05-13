export default async (request, context) => {
    const response = await context.next();

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) return response;

    let html = await response.text();

    const pattern = /<!--#include virtual="([^"]+)" -->/g;
    const matches = [...html.matchAll(pattern)];

    for (const match of matches) {
        try {
            const includeUrl = new URL(match[1], request.url);
            const res = await fetch(includeUrl.toString());
            const content = res.ok ? await res.text() : '';
            html = html.replace(match[0], content);
        } catch {
            html = html.replace(match[0], '');
        }
    }

    return new Response(html, {
        status: response.status,
        headers: response.headers,
    });
};
