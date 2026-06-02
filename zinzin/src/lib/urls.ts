export function appBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function viewUrl(zineId: string): string {
  return `${appBaseUrl()}/z/${zineId}`;
}

export function editUrl(zineId: string, editSecret: string): string {
  return `${appBaseUrl()}/e/${zineId}?key=${encodeURIComponent(editSecret)}`;
}
