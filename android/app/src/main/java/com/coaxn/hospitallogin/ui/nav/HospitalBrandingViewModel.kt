package com.coaxn.hospitallogin.ui.nav

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/** Fetches just enough to show the hospital's logo in the top bar for staff
 * roles. Admins can read it straight from the settings/profile route (the
 * same one the Settings screen uses); receptionists can't call that admin-only
 * route, so for them this falls back to the dashboard route's logoUrl field. */
class HospitalBrandingViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _logoUrl = MutableStateFlow<String?>(null)
    val logoUrl: StateFlow<String?> = _logoUrl.asStateFlow()

    fun load() {
        viewModelScope.launch {
            val profile = runCatching { api.getHospitalProfile() }.getOrNull()
            val profileLogo = profile?.takeIf { it.isSuccessful }?.body()?.logoUrl
            if (profileLogo != null) {
                _logoUrl.value = profileLogo
                return@launch
            }
            runCatching { api.getDashboard() }.onSuccess { response ->
                if (response.isSuccessful) {
                    response.body()?.let { _logoUrl.value = it.logoUrl }
                }
            }
        }
    }
}
