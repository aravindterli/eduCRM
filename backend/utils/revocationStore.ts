/**
 * In-memory SSO session revocation store.
 *
 * When the SSO Dashboard sends a LOGOUT_USER back-channel webhook,
 * the user's email is added here with a TTL equal to the JWT maxAge
 * (default 8 hours). Any request that arrives with a JWT belonging
 * to a revoked email is rejected with 401 until the TTL expires.
 *
 * This is kept in-memory (rather than Redis/DB) to keep the stack
 * dependency-free.  In a multi-process deployment, couple this with
 * a Redis SET or broadcast via Socket.io cluster events.
 */

interface RevokedEntry {
  revokedAt: number;
  ttlMs: number;
}

// TTL: 8 hours — must be >= the SSO JWT maxAge so stale tokens can never sneak back in
const DEFAULT_TTL_MS = 8 * 60 * 60 * 1000;

class RevocationStore {
  private store = new Map<string, RevokedEntry>();

  /** Revoke all active sessions for a given email. */
  revoke(email: string, ttlMs = DEFAULT_TTL_MS): void {
    this.store.set(email.toLowerCase().trim(), {
      revokedAt: Date.now(),
      ttlMs,
    });
    console.log(
      `[RevocationStore] Revoked session for: ${email} (TTL ${ttlMs / 1000}s)`
    );
  }

  /** Returns true if the email has an active revocation entry. */
  isRevoked(email: string): boolean {
    const entry = this.store.get(email.toLowerCase().trim());
    if (!entry) return false;
    if (Date.now() - entry.revokedAt > entry.ttlMs) {
      // TTL expired — clean up
      this.store.delete(email.toLowerCase().trim());
      return false;
    }
    return true;
  }

  /** Purge all expired entries (call periodically to avoid memory growth). */
  gc(): void {
    const now = Date.now();
    for (const [email, entry] of this.store.entries()) {
      if (now - entry.revokedAt > entry.ttlMs) {
        this.store.delete(email);
      }
    }
  }
}

// Singleton — shared across all requests in the same process
export const revocationStore = new RevocationStore();

// Garbage-collect every 30 minutes
setInterval(() => revocationStore.gc(), 30 * 60 * 1000);
