package com.coaxn.hospitallogin.ui.dashboard

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.DashboardResponse
import com.coaxn.hospitallogin.ui.common.ResumeGate
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class DashboardViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<DashboardResponse>>(UiState.Loading)
    val state: StateFlow<UiState<DashboardResponse>> = _state.asStateFlow()

    private val resumeGate = ResumeGate()

    init {
        load()
    }

    fun reloadOnResume() {
        if (resumeGate.shouldReload()) load()
    }

    fun load(silent: Boolean = false) {
        if (!silent) _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getDashboard()
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _state.value = UiState.Success(body)
                } else if (!silent) {
                    _state.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                if (!silent) _state.value = UiState.Error(e.message ?: "Could not reach the server")
            }
        }
    }
}
