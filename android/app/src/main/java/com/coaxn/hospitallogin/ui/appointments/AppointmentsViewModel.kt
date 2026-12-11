package com.coaxn.hospitallogin.ui.appointments

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.network.ManualBookingRequest
import com.coaxn.hospitallogin.network.RescheduleRequest
import com.coaxn.hospitallogin.network.SlotDto
import com.coaxn.hospitallogin.network.StatusRequest
import com.coaxn.hospitallogin.ui.common.ResumeGate
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class AppointmentFilters(
    val date: String? = null,
    val dateFrom: String? = null,
    val dateTo: String? = null,
    val doctorId: String? = null,
    val status: String? = null,
    val search: String? = null,
)

class AppointmentsListViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<List<AppointmentDto>>>(UiState.Loading)
    val state: StateFlow<UiState<List<AppointmentDto>>> = _state.asStateFlow()

    private val _doctors = MutableStateFlow<List<DoctorDto>>(emptyList())
    val doctors: StateFlow<List<DoctorDto>> = _doctors.asStateFlow()

    private val _filters = MutableStateFlow(AppointmentFilters())
    val filters: StateFlow<AppointmentFilters> = _filters.asStateFlow()

    private val _actionError = MutableStateFlow<String?>(null)
    val actionError: StateFlow<String?> = _actionError.asStateFlow()

    private val _rescheduleDates = MutableStateFlow<UiState<List<String>>>(UiState.Loading)
    val rescheduleDates: StateFlow<UiState<List<String>>> = _rescheduleDates.asStateFlow()

    private val _rescheduleSlots = MutableStateFlow<UiState<List<SlotDto>>>(UiState.Success(emptyList()))
    val rescheduleSlots: StateFlow<UiState<List<SlotDto>>> = _rescheduleSlots.asStateFlow()

    private var searchJob: kotlinx.coroutines.Job? = null
    private val resumeGate = ResumeGate()

    init {
        loadDoctors()
        load()
    }

    fun reloadOnResume() {
        if (resumeGate.shouldReload()) load()
    }

    private fun loadDoctors() {
        viewModelScope.launch {
            runCatching { api.listDoctors(pageSize = 100) }.onSuccess { response ->
                response.body()?.let { _doctors.value = it.items }
            }
        }
    }

    fun setFilters(filters: AppointmentFilters) {
        _filters.value = filters
        load()
    }

    fun setSearch(query: String) {
        searchJob?.cancel()
        searchJob = viewModelScope.launch {
            kotlinx.coroutines.delay(300)
            _filters.value = _filters.value.copy(search = query.ifBlank { null })
            load()
        }
    }

    fun load(silent: Boolean = false) {
        if (!silent) _state.value = UiState.Loading
        val f = _filters.value
        viewModelScope.launch {
            try {
                val response = api.listAppointments(
                    date = f.date,
                    dateFrom = f.dateFrom,
                    dateTo = f.dateTo,
                    doctorId = f.doctorId,
                    status = f.status,
                    search = f.search,
                    pageSize = 100,
                )
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _state.value = UiState.Success(body.items)
                } else if (!silent) {
                    _state.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                if (!silent) _state.value = UiState.Error(e.message ?: "Could not reach the server")
            }
        }
    }

    fun updateStatus(appointmentId: String, status: String) {
        viewModelScope.launch {
            runCatching { api.updateAppointmentStatus(appointmentId, StatusRequest(status)) }
                .onSuccess { response ->
                    if (response.isSuccessful) load() else _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
                .onFailure { _actionError.value = it.message ?: "Could not update status" }
        }
    }

    fun reschedule(appointmentId: String, date: String, startTime: String, onDone: () -> Unit) {
        viewModelScope.launch {
            runCatching { api.rescheduleAppointment(appointmentId, RescheduleRequest(date, startTime)) }
                .onSuccess { response ->
                    if (response.isSuccessful) {
                        load()
                        onDone()
                    } else {
                        _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                    }
                }
                .onFailure { _actionError.value = it.message ?: "Could not reschedule" }
        }
    }

    fun loadRescheduleDates(doctorId: String) {
        _rescheduleDates.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getAvailableSlots(doctorId)
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _rescheduleDates.value = UiState.Success(body.dates ?: emptyList())
                } else {
                    _rescheduleDates.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _rescheduleDates.value = UiState.Error(e.message ?: "Could not load available dates")
            }
        }
    }

    fun loadRescheduleSlots(doctorId: String, date: String) {
        _rescheduleSlots.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getAvailableSlots(doctorId, date)
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _rescheduleSlots.value = UiState.Success(body.slots ?: emptyList())
                } else {
                    _rescheduleSlots.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _rescheduleSlots.value = UiState.Error(e.message ?: "Could not load available slots")
            }
        }
    }

    fun resetRescheduleSlots() {
        _rescheduleSlots.value = UiState.Success(emptyList())
    }
}

class NewAppointmentViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _doctors = MutableStateFlow<List<DoctorDto>>(emptyList())
    val doctors: StateFlow<List<DoctorDto>> = _doctors.asStateFlow()

    private val _dates = MutableStateFlow<UiState<List<String>>>(UiState.Success(emptyList()))
    val dates: StateFlow<UiState<List<String>>> = _dates.asStateFlow()

    private val _slots = MutableStateFlow<UiState<List<SlotDto>>>(UiState.Success(emptyList()))
    val slots: StateFlow<UiState<List<SlotDto>>> = _slots.asStateFlow()

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private val _created = MutableStateFlow(false)
    val created: StateFlow<Boolean> = _created.asStateFlow()

    init {
        viewModelScope.launch {
            runCatching { api.listDoctors(pageSize = 100) }.onSuccess { response ->
                response.body()?.let { _doctors.value = it.items }
            }
        }
    }

    fun loadDates(doctorId: String) {
        _dates.value = UiState.Loading
        _slots.value = UiState.Success(emptyList())
        viewModelScope.launch {
            try {
                val response = api.getAvailableSlots(doctorId)
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _dates.value = UiState.Success(body.dates ?: emptyList())
                } else {
                    _dates.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _dates.value = UiState.Error(e.message ?: "Could not load available dates")
            }
        }
    }

    fun loadSlots(doctorId: String, date: String) {
        _slots.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getAvailableSlots(doctorId, date)
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _slots.value = UiState.Success(body.slots ?: emptyList())
                } else {
                    _slots.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _slots.value = UiState.Error(e.message ?: "Could not load available slots")
            }
        }
    }

    fun book(
        doctorId: String,
        date: String,
        startTime: String,
        patientName: String,
        patientMobile: String,
        patientAge: Int?,
        patientGender: String?,
        notes: String?,
    ) {
        viewModelScope.launch {
            try {
                val response = api.createAppointment(
                    ManualBookingRequest(doctorId, date, startTime, patientName, patientMobile, patientAge, patientGender, notes),
                )
                if (response.isSuccessful) {
                    _created.value = true
                } else {
                    _error.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
            } catch (e: Exception) {
                _error.value = e.message ?: "Could not book appointment"
            }
        }
    }
}
