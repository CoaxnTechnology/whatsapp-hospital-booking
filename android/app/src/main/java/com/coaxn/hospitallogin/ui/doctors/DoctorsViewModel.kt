package com.coaxn.hospitallogin.ui.doctors

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.network.DoctorRequest
import com.coaxn.hospitallogin.network.ScheduleEntryRequest
import com.coaxn.hospitallogin.network.StatusRequest
import com.coaxn.hospitallogin.network.UnavailableDateRequest
import com.coaxn.hospitallogin.ui.common.ResumeGate
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class DoctorsListViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<List<DoctorDto>>>(UiState.Loading)
    val state: StateFlow<UiState<List<DoctorDto>>> = _state.asStateFlow()

    private val resumeGate = ResumeGate()

    init { load() }

    fun reloadOnResume() {
        if (resumeGate.shouldReload()) load()
    }

    fun load() {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.listDoctors(pageSize = 100)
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

data class ScheduleRow(
    val weekday: Int,
    val enabled: Boolean,
    val startTime: String,
    val endTime: String,
    val breakStart: String,
    val breakEnd: String,
    val startTimeError: String? = null,
    val endTimeError: String? = null,
    val breakStartError: String? = null,
    val breakEndError: String? = null,
)

class DoctorDetailViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<DoctorDto>>(UiState.Loading)
    val state: StateFlow<UiState<DoctorDto>> = _state.asStateFlow()

    private val _actionError = MutableStateFlow<String?>(null)
    val actionError: StateFlow<String?> = _actionError.asStateFlow()

    fun load(doctorId: String) {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getDoctor(doctorId)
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

    fun updateInfo(doctorId: String, name: String, specialization: String, qualification: String?, consultationDuration: Int, fee: Double?) {
        viewModelScope.launch {
            runCatching {
                api.updateDoctor(doctorId, DoctorRequest(name, specialization, qualification, null, consultationDuration, fee))
            }.onSuccess { response ->
                if (response.isSuccessful) load(doctorId) else _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
            }.onFailure { _actionError.value = it.message ?: "Could not save changes" }
        }
    }

    fun setStatus(doctorId: String, status: String) {
        viewModelScope.launch {
            runCatching { api.setDoctorStatus(doctorId, StatusRequest(status)) }
                .onSuccess { load(doctorId) }
                .onFailure { _actionError.value = it.message ?: "Could not update status" }
        }
    }

    fun saveSchedule(doctorId: String, rows: List<ScheduleRow>) {
        viewModelScope.launch {
            val entries = rows.filter { it.enabled }.map {
                ScheduleEntryRequest(
                    weekday = it.weekday,
                    startTime = it.startTime,
                    endTime = it.endTime,
                    breakStart = it.breakStart.ifBlank { null },
                    breakEnd = it.breakEnd.ifBlank { null },
                )
            }
            runCatching { api.saveDoctorSchedule(doctorId, entries) }
                .onSuccess { response ->
                    if (response.isSuccessful) load(doctorId) else _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
                .onFailure { _actionError.value = it.message ?: "Could not save schedule" }
        }
    }

    fun addUnavailableDate(doctorId: String, date: String, reason: String?) {
        viewModelScope.launch {
            runCatching { api.addUnavailableDate(doctorId, UnavailableDateRequest(date, reason)) }
                .onSuccess { response ->
                    if (response.isSuccessful) load(doctorId) else _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
                .onFailure { _actionError.value = it.message ?: "Could not add date" }
        }
    }

    fun removeUnavailableDate(doctorId: String, entryId: String) {
        viewModelScope.launch {
            runCatching { api.removeUnavailableDate(doctorId, entryId) }.onSuccess { load(doctorId) }
        }
    }
}

class NewDoctorViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private val _created = MutableStateFlow(false)
    val created: StateFlow<Boolean> = _created.asStateFlow()

    fun create(name: String, specialization: String, qualification: String?, consultationDuration: Int, fee: Double?) {
        viewModelScope.launch {
            try {
                val response = api.createDoctor(DoctorRequest(name, specialization, qualification, null, consultationDuration, fee))
                if (response.isSuccessful) {
                    _created.value = true
                } else {
                    _error.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
            } catch (e: Exception) {
                _error.value = e.message ?: "Could not create doctor"
            }
        }
    }
}
