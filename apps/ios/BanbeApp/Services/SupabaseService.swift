import Foundation
import Supabase

/// Single shared Supabase client for the app — mirrors src/lib/supabase.js
/// on the web side: same project, same anon (public) key. The anon key is
/// safe to ship in the client; it only ever acts under RLS as `anon` or
/// `authenticated`, exactly like the web app's bundled copy.
///
/// Requesting the sign-in code itself goes through the same
/// /api/auth (type: send_email_code) Vercel function the web app uses (see
/// AuthAPIService) rather than Supabase's own `signInWithOTP` — that
/// function delivers via Gmail with no meaningful limit, where Supabase's
/// own built-in mailer is capped at a handful of emails per hour and
/// starts failing with "email rate limit exceeded" almost immediately.
/// Only *verifying* the code (`verifyOTP(type: .email)`) talks to Supabase
/// directly — that's just checking a token, not sending anything, so it
/// isn't subject to that limit and needs no server round trip.
enum SupabaseService {
    static let client: SupabaseClient = {
        guard let url = URL(string: AppConfig.supabaseURL) else {
            fatalError("Invalid Supabase URL: \(AppConfig.supabaseURL)")
        }
        // emitLocalSessionAsInitialSession: the stored session is emitted as the initial one straight away (the
        // SDK's upcoming default; silences its runtime warning). It may be expired: that's fine here, every
        // request fetches its token through `auth.session`, which refreshes first, and the refreshed session
        // then arrives as `.tokenRefreshed` (or `.signedOut` if it can't be), which AuthViewModel handles.
        return SupabaseClient(
            supabaseURL: url,
            supabaseKey: AppConfig.supabaseAnonKey,
            options: SupabaseClientOptions(auth: .init(emitLocalSessionAsInitialSession: true))
        )
    }()
}

/// Supabase project values, read from the same bundled JSON the web app and
/// API functions use (src/data/supabase.json). Keeping them out of this file
/// means the public anon key has exactly one copy in the repo; project.yml
/// adds the JSON to the app bundle as a resource.
///
/// Named AppConfig, not Environment — SwiftUI's own `Environment` property
/// wrapper lives in the same module namespace, and a same-named enum here
/// shadows it everywhere in the app (breaks `@Environment(\.dismiss)` etc.
/// with a confusing "cannot be used as an attribute" error).
enum AppConfig {
    private static let sharedSupabase: [String: Any] = {
        guard let url = Bundle.main.url(forResource: "supabase", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            fatalError("Missing bundled supabase.json — run xcodegen generate")
        }
        return json
    }()
    static let supabaseURL = sharedSupabase["url"] as? String ?? ""
    static let supabaseAnonKey = sharedSupabase["anonKey"] as? String ?? ""

    /// Base URL of the deployed web app's /api/* Vercel functions — the
    /// same origin AUTH_REDIRECT_URL points at in .env.example. A relative
    /// fetch('/api/...'), which is how the web app calls this, only works
    /// because the web app is served from that origin; iOS has no origin
    /// of its own, so this needs to be an absolute URL to wherever the API
    /// is actually deployed. Update this if that changes.
    static let apiBaseURL = "https://www.banbe.app"

    /// The ONE canonical origin for a public, unauthenticated /surveys/
    /// <publicId> link (and any other public web page this app links to) —
    /// mirrors `PUBLIC_WEB_ORIGIN` in src/lib/surveyLink.js on the web side.
    /// SurveysHostingView previously hardcoded `https://banbe.app`, a domain
    /// this deployment does not own (Vercel domain lookup: 403/unattached) —
    /// confirmed via `vercel project ls`/`vercel domains ls` that this app's
    /// real, currently-serving production origin is `apiBaseURL` above, so
    /// this is simply a clearly-named alias for that same verified value,
    /// not a second source of truth. Update both together if the project
    /// ever gets a real custom domain.
    static let publicWebOrigin = apiBaseURL
}
