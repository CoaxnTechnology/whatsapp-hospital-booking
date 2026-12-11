package com.coaxn.hospitallogin.ui.users

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.HospitalUserRequest
import com.coaxn.hospitallogin.network.StatusRequest
import com.coaxn.hospitallogin.network.UserRecordDto
import com.coaxn.hospitallogin.ui.common.ResumeGate
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class UsersListViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<List<UserRecordDto>>>(UiState.Loading)
    val state: StateFlow<UiState<List<UserRecordDto>>> = _state.asStateFlow()

    private val resumeGate = ResumeGate()

    init { load() }

    fun reloadOnResume() {
        if (resumeGate.shouldReload()) load()
    }

    fun load() {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.listUsers(pageSize = 100)
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _state.value = UiState.Success(body.items)
                } else {
                    _state.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _state.value = UiState.Error(e.message ?: "Could not reach the server")
            }
        }
    }
}

class UserDetailViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<UserRecordDto>>(UiState.Loading)
    val state: StateFlow<UiState<UserRecordDto>> = _state.asStateFlow()

    private val _actionError = MutableStateFlow<String?>(null)
    val actionError: StateFlow<String?> = _actionError.asStateFlow()

    fun load(userId: String) {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getUser(userId)
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _state.value = UiState.Success(body)
                } else {
                    _state.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _state.value = UiState.Error(e.message ?: "Could not reach the server")
            }
        }
    }

    fun update(userId: String, name: String, email: String, role: String) {
        viewModelScope.launch {
            runCatching { api.updateUser(userId, HospitalUserRequest(name, email, role)) }
                .onSuccess { response ->
                    if (response.isSuccessful) load(userId) else _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
                .onFailure { _actionError.value = it.message ?: "Could not save changes" }
        }
    }

    fun setStatus(userId: String, status: String) {
        viewModelScope.launch {
            runCatching { api.setUserStatus(userId, StatusRequest(status)) }
                .onSuccess { load(userId) }
                .onFailure { _actionError.value = it.message ?: "Could not update status" }
        }
    }
}

class NewUserViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private val _created = MutableStateFlow(false)
    val created: StateFlow<Boolean> = _created.asStateFlow()

    fun create(name: String, email: String, role: String, password: String) {
        viewModelScope.launch {
            try {
                val response = api.createUser(HospitalUserRequest(name, email, role, password))
                if (response.isSuccessful) {
                    _created.value = true
                } else {
                    _error.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
            } catch (e: Exception) {
                _error.value = e.message ?: "Could not create staff user"
            }
        }
    }
}
