package com.coaxn.hospitallogin.ui.settings

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.coaxn.hospitallogin.network.ApiClient
import com.coaxn.hospitallogin.network.ConnectWhatsappRequest
import com.coaxn.hospitallogin.network.CustomMenuItemDto
import com.coaxn.hospitallogin.network.CustomMenuItemRequest
import com.coaxn.hospitallogin.network.HospitalDto
import com.coaxn.hospitallogin.network.HospitalRequest
import com.coaxn.hospitallogin.network.MessageTemplateDto
import com.coaxn.hospitallogin.network.MessageTemplateRequest
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.retrofitErrorMessage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import java.io.File

class SettingsViewModel(application: Application) : AndroidViewModel(application) {
    private val api = ApiClient.get(application)

    private val _profile = MutableStateFlow<UiState<HospitalDto>>(UiState.Loading)
    val profile: StateFlow<UiState<HospitalDto>> = _profile.asStateFlow()

    private val _templates = MutableStateFlow<List<MessageTemplateDto>>(emptyList())
    val templates: StateFlow<List<MessageTemplateDto>> = _templates.asStateFlow()

    private val _customMenuItems = MutableStateFlow<List<CustomMenuItemDto>>(emptyList())
    val customMenuItems: StateFlow<List<CustomMenuItemDto>> = _customMenuItems.asStateFlow()

    private val _actionError = MutableStateFlow<String?>(null)
    val actionError: StateFlow<String?> = _actionError.asStateFlow()

    private val _actionSuccess = MutableStateFlow<String?>(null)
    val actionSuccess: StateFlow<String?> = _actionSuccess.asStateFlow()

    private val _whatsappActionPending = MutableStateFlow(false)
    val whatsappActionPending: StateFlow<Boolean> = _whatsappActionPending.asStateFlow()

    fun consumeActionSuccess() {
        _actionSuccess.value = null
    }

    init {
        loadProfile()
    }

    fun loadProfile() {
        _profile.value = UiState.Loading
        viewModelScope.launch {
            try {
                val response = api.getHospitalProfile()
                val body = response.body()
                if (response.isSuccessful && body != null) {
                    _profile.value = UiState.Success(body)
                } else {
                    _profile.value = UiState.Error(retrofitErrorMessage(response.code(), response.errorBody()?.string()))
                }
            } catch (e: Exception) {
                _profile.value = UiState.Error(e.message ?: "Could not reach the server")
            }
        }
    }

    fun updateProfile(name: String, address: String?, contactPerson: String?, email: String?, phone: String?, timezone: String) {
        viewModelScope.launch {
            runCatching { api.updateHospitalProfile(HospitalRequest(name, address, contactPerson, email, phone, timezone)) }
                .onSuccess { response ->
                    if (response.isSuccessful) {
                        loadProfile()
                        _actionSuccess.value = "Profile saved"
                    } else {
                        _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                    }
                }
                .onFailure { _actionError.value = it.message ?: "Could not save changes" }
        }
    }

    fun uploadLogo(uri: Uri) {
        viewModelScope.launch {
            try {
                val context = getApplication<Application>()
                val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                if (bytes == null) {
                    _actionError.value = "Could not read the selected image"
                    return@launch
                }
                val tempFile = File.createTempFile("logo", ".jpg", context.cacheDir).apply { writeBytes(bytes) }
                val part = MultipartBody.Part.createFormData(
                    "logo", tempFile.name, tempFile.asRequestBody("image/*".toMediaTypeOrNull()),
                )
                val response = api.uploadLogo(part)
                if (response.isSuccessful) {
                    loadProfile()
                    _actionSuccess.value = "Logo updated"
                } else {
                    _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                }
            } catch (e: Exception) {
                _actionError.value = e.message ?: "Could not upload logo"
            }
        }
    }

    fun removeLogo() {
        viewModelScope.launch {
            runCatching { api.removeLogo() }
                .onSuccess {
                    loadProfile()
                    _actionSuccess.value = "Logo removed"
                }
        }
    }

    fun connectWhatsapp(wabaId: String, phoneNumberId: String, businessId: String, phoneNumber: String, accessToken: String) {
        viewModelScope.launch {
            _whatsappActionPending.value = true
            runCatching { api.connectWhatsapp(ConnectWhatsappRequest(wabaId, phoneNumberId, businessId, phoneNumber, accessToken)) }
                .onSuccess { response ->
                    if (response.isSuccessful) {
                        loadProfile()
                        _actionSuccess.value = "WhatsApp connected"
                    } else {
                        _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                    }
                }
                .onFailure { _actionError.value = it.message ?: "Could not connect WhatsApp" }
            _whatsappActionPending.value = false
        }
    }

    fun disconnectWhatsapp() {
        viewModelScope.launch {
            _whatsappActionPending.value = true
            runCatching { api.disconnectWhatsapp() }
                .onSuccess { response ->
                    if (response.isSuccessful) {
                        loadProfile()
                        _actionSuccess.value = "WhatsApp disconnected"
                    } else {
                        _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                    }
                }
                .onFailure { _actionError.value = it.message ?: "Could not disconnect WhatsApp" }
            _whatsappActionPending.value = false
        }
    }

    fun loadTemplates() {
        viewModelScope.launch {
            runCatching { api.getMessageTemplates() }
                .onSuccess { response ->
                    if (response.isSuccessful) {
                        response.body()?.let { _templates.value = it }
                    } else {
                        _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                    }
                }
                .onFailure { _actionError.value = it.message ?: "Could not load message templates" }
        }
    }

    fun saveTemplate(key: String, body: String) {
        viewModelScope.launch {
            runCatching { api.saveMessageTemplate(MessageTemplateRequest(key, body)) }
                .onSuccess {
                    loadTemplates()
                    _actionSuccess.value = "Template saved"
                }
                .onFailure { _actionError.value = it.message ?: "Could not save template" }
        }
    }

    fun resetTemplate(key: String) {
        viewModelScope.launch {
            runCatching { api.resetMessageTemplate(key) }
                .onSuccess {
                    loadTemplates()
                    _actionSuccess.value = "Template reset to default"
                }
                .onFailure { _actionError.value = it.message ?: "Could not reset template" }
        }
    }

    fun loadCustomMenuItems() {
        viewModelScope.launch {
            runCatching { api.listCustomMenuItems() }
                .onSuccess { response ->
                    if (response.isSuccessful) {
                        response.body()?.let { _customMenuItems.value = it }
                    } else {
                        _actionError.value = retrofitErrorMessage(response.code(), response.errorBody()?.string())
                    }
                }
                .onFailure { _actionError.value = it.message ?: "Could not load custom menu items" }
        }
    }

    fun addCustomMenuItem(title: String, replyMessage: String) {
        viewModelScope.launch {
            runCatching { api.createCustomMenuItem(CustomMenuItemRequest(title, replyMessage)) }
                .onSuccess {
                    loadCustomMenuItems()
                    _actionSuccess.value = "Menu item added"
                }
                .onFailure { _actionError.value = it.message ?: "Could not add menu item" }
        }
    }

    fun deleteCustomMenuItem(id: String) {
        viewModelScope.launch {
            runCatching { api.deleteCustomMenuItem(id) }
                .onSuccess {
                    loadCustomMenuItems()
                    _actionSuccess.value = "Menu item removed"
                }
                .onFailure { _actionError.value = it.message ?: "Could not remove menu item" }
        }
    }
}
