export function GET(): Response {
  return new Response(
    JSON.stringify({ status: 'ok', service: 'exponential-marketing-agency' }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
