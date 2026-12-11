package com.coaxn.hospitallogin.ui.common

/**
 * Pairs with [RefreshOnResume]. A ViewModel's own `init` already loads data
 * once, but RefreshOnResume's very first callback fires again almost
 * immediately after that (Android replays the current lifecycle state to a
 * freshly-registered observer) — without this, every screen's first open
 * fetches the same data twice. Lives on the ViewModel (not in Composable
 * state) so it survives a child screen being pushed on top and popped back:
 * exactly the one redundant call right after construction is skipped, and
 * every later resume — including the real "I just created something,
 * refresh the list" one — reloads as normal.
 */
class ResumeGate {
    private var skipNext = true

    fun shouldReload(): Boolean {
        if (skipNext) {
            skipNext = false
            return false
        }
        return true
    }
}
