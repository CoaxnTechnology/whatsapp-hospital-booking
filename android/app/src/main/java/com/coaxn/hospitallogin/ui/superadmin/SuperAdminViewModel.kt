package com.coaxn.hospitallogin.ui.superadmin

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.HospitalDetailResponse
import com.coaxn.hospitallogin.network.HospitalDto
import com.coaxn.hospitallogin.network.HospitalStatusRequest
import com.coaxn.hospitallogin.network.HospitalWithAdminRequest
import com.coaxn.hospitallogin.network.PaymentRequest
import com.coaxn.hospitallogin.network.SuperAdminOverviewResponse
import com.coaxn.hospitallogin.network.WhatsappConnectionDto
import com.coaxn.hospitallogin.ui.common.ResumeGate
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class OverviewViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<SuperAdminOverviewResponse>>(UiState.Loading)
    val state: StateFlow<UiState<SuperAdminOverviewResponse>> = _state.asStateFlow()

    private val resumeGate = ResumeGate()

    init { load() }

    fun reloadOnResume() {
        if (resumeGate.shouldReload()) load()
    }

    fun load() {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getSuperAdminOverview()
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
}

class HospitalsListViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<List<HospitalDto>>>(UiState.Loading)
    val state: StateFlow<UiState<List<HospitalDto>>> = _state.asStateFlow()

    private val resumeGate = ResumeGate()

    init { load() }

    fun reloadOnResume() {
        if (resumeGate.shouldReload()) load()
    }

    fun load() {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.listHospitals(pageSize = 100)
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

class HospitalDetailViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<HospitalDetailResponse>>(UiState.Loading)
    val state: StateFlow<UiState<HospitalDetailResponse>> = _state.asStateFlow()

    private val _actionError = MutableStateFlow<String?>(null)
    val actionError: StateFlow<String?> = _actionError.asStateFlow()

    fun load(hospitalId: String) {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getHospitalDetail(hospitalId)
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

    fun setStatus(hospitalId: String, status: String, reason: String) {
        viewModelScope.launch {
            runCatching { api.setHospitalStatus(hospitalId, HospitalStatusRequest(status, reason)) }
                .onSuccess { response ->
                    if (response.isSuccessful) load(hospitalId) else _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
                .onFailure { _actionError.value = it.message ?: "Could not update status" }
        }
    }

    fun recordPayment(hospitalId: String, notes: String) {
        viewModelScope.launch {
            runCatching { api.recordHospitalPayment(hospitalId, PaymentRequest(notes)) }
                .onSuccess { response ->
                    if (response.isSuccessful) load(hospitalId) else _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
                .onFailure { _actionError.value = it.message ?: "Could not record payment" }
        }
    }
}

class NewHospitalViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private val _created = MutableStateFlow(false)
    val created: StateFlow<Boolean> = _created.asStateFlow()

    fun create(
        name: String, address: String?, contactPerson: String?, email: String?, phone: String?, timezone: String,
        adminName: String, adminEmail: String, adminPassword: String, trialDays: Int,
    ) {
        viewModelScope.launch {
            try {
                val response = api.createHospital(
                    HospitalWithAdminRequest(name, address, contactPerson, email, phone, timezone, adminName, adminEmail, adminPassword, trialDays),
                )
                if (response.isSuccessful) {
                    _created.value = true
                } else {
                    _error.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
            } catch (e: Exception) {
                _error.value = e.message ?: "Could not create hospital"
            }
        }
    }
}

class WhatsappMonitoringViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<List<WhatsappConnectionDto>>>(UiState.Loading)
    val state: StateFlow<UiState<List<WhatsappConnectionDto>>> = _state.asStateFlow()

    private val resumeGate = ResumeGate()

    init { load() }

    fun reloadOnResume() {
        if (resumeGate.shouldReload()) load()
    }

    fun load() {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.listWhatsappConnections()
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
}
