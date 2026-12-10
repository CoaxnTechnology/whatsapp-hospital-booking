package com.coaxn.hospitallogin

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.rememberCoroutineScope
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.WindowCompat
import com.coaxn.hospitallogin.data.Session
import com.coaxn.hospitallogin.data.SessionStore
import com.coaxn.hospitallogin.ui.login.LoginScreen
import com.coaxn.hospitallogin.ui.nav.AppNavHost
import com.coaxn.hospitallogin.ui.theme.HospitalLoginTheme
import kotlinx.coroutines.launch

/** Distinguishes "haven't read DataStore yet" (keep the splash screen up) from
 * "read it, here's whatever session (or null) was found". */
private sealed class SessionLoadState {
    data object Loading : SessionLoadState()
    data class Loaded(val session: Session?) : SessionLoadState()
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, true)

        // setKeepOnScreenCondition is polled by the system outside of Compose's
        // recomposition, so it reads this holder directly rather than a @Composable state.
        val loadState = mutableStateOf<SessionLoadState>(SessionLoadState.Loading)
        splashScreen.setKeepOnScreenCondition { loadState.value is SessionLoadState.Loading }

        setContent {
            HospitalLoginTheme {
                val sessionStore = SessionStore.get(this)
                val scope = rememberCoroutineScope()

                // produceState only transitions once the Flow emits its real first
                // value — unlike collectAsState(initial = null), it never reports a
                // synthetic "logged out" state before DataStore has actually loaded.
                val current by produceState<SessionLoadState>(SessionLoadState.Loading, sessionStore) {
                    sessionStore.sessionFlow.collect { value = SessionLoadState.Loaded(it) }
                }
                loadState.value = current

                when (val s = current) {
                    is SessionLoadState.Loading -> Unit
                    is SessionLoadState.Loaded -> {
                        val session = s.session
                        if (session == null) {
                            LoginScreen()
                        } else {
                            AppNavHost(
                                session = session,
                                onSignOut = { scope.launch { sessionStore.clear() } },
                            )
                        }
                    }
                }
            }
        }
    }
}
