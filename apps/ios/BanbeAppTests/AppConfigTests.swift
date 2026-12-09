import XCTest
@testable import BanbeApp

/// The app now reads its Supabase URL + public anon key from the bundled
/// src/data/supabase.json instead of Swift literals. A build proves the file
/// was copied; this proves AppConfig can actually read it at runtime.
final class AppConfigTests: XCTestCase {
    func testSharedSupabaseConfigIsBundledAndReadable() throws {
        XCTAssertFalse(AppConfig.supabaseURL.isEmpty)
        XCTAssertNotNil(URL(string: AppConfig.supabaseURL))
        XCTAssertFalse(AppConfig.supabaseAnonKey.isEmpty)
        // A public anon JWT has three dot-separated segments. Do not print it.
        XCTAssertEqual(AppConfig.supabaseAnonKey.split(separator: ".").count, 3)
    }
}
