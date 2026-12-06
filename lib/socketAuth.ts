export function socketAuth(done: (auth: Record<string, string | null>) => void) {
  done({
    token: localStorage.getItem('instructor:token'),
    sessionToken: localStorage.getItem('instructor:sessionToken'),
  });
}
