package com.coaxn.hospitallogin.ui.patients

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.PatientDto
import com.coaxn.hospitallogin.network.PatientRequest
import com.coaxn.hospitallogin.ui.common.ResumeGate
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class PatientsListViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<List<PatientDto>>>(UiState.Loading)
    val state: StateFlow<UiState<List<PatientDto>>> = _state.asStateFlow()

    private var searchJob: kotlinx.coroutines.Job? = null
    private val resumeGate = ResumeGate()

    init {
        load(null)
    }

    fun reloadOnResume(search: String?) {
        if (resumeGate.shouldReload()) load(search)
    }

    fun search(query: String) {
        searchJob?.cancel()
        searchJob = viewModelScope.launch {
            kotlinx.coroutines.delay(300)
            load(query.ifBlank { null })
        }
    }

    fun load(search: String?, silent: Boolean = false) {
        if (!silent) _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.listPatients(pageSize = 50, search = search)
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
}

class PatientDetailViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _state = MutableStateFlow<UiState<PatientDto>>(UiState.Loading)
    val state: StateFlow<UiState<PatientDto>> = _state.asStateFlow()

    private val _saveError = MutableStateFlow<String?>(null)
    val saveError: StateFlow<String?> = _saveError.asStateFlow()

    fun load(patientId: String) {
        _state.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getPatient(patientId)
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

    fun save(patientId: String, name: String, mobile: String, age: Int?, gender: String?) {
        viewModelScope.launch {
            try {
                val response = api.updatePatient(patientId, PatientRequest(name, mobile, age, gender))
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _saveError.value = null
                    load(patientId)
                } else {
                    _saveError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
            } catch (e: Exception) {
                _saveError.value = e.message ?: "Could not save changes"
            }
        }
    }
}
