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
 * roles — the dashboard endpoint is the only mobile route both admins and
 * receptionists can call that returns it. */
class HospitalBrandingViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _logoUrl = MutableStateFlow<String?>(null)
    val logoUrl: StateFlow<String?> = _logoUrl.asStateFlow()

    fun load() {
        viewModelScope.launch {
            runCatching { api.getDashboard() }.onSuccess { response ->
                if (response.isSuccessful) {
                    response.body()?.let { _logoUrl.value = it.logoUrl }
                }
            }
        }
    }
}
