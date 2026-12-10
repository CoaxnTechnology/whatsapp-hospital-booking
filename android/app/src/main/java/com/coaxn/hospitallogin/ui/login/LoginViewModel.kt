package com.coaxn.hospitallogin.ui.login

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.data.SessionStore
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.LoginRequest
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed class LoginUiState {
    data object Idle : LoginUiState()
    data object Loading : LoginUiState()
    data class Error(val message: String) : LoginUiState()
}

class LoginViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)
    private val sessionStore = SessionStore.get(application)

    private val _state = MutableStateFlow<LoginUiState>(LoginUiState.Idle)
    val state: StateFlow<LoginUiState> = _state.asStateFlow()

    fun login(email: String, password: String) {
        if (email.isBlank() || password.isBlank()) {
            _state.value = LoginUiState.Error("Enter your email and password")
            return
        }
        _state.value = LoginUiState.Loading
        viewModelScope.launch {
            try {
                val response = api.login(LoginRequest(email.trim(), password))
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    sessionStore.save(body.token, body.user)
                    _state.value = LoginUiState.Idle
                } else {
                    _state.value = LoginUiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _state.value = LoginUiState.Error(e.message ?: "Could not reach the server")
            }
        }
    }
}
