package com.coaxn.hospitallogin.ui.common

sealed class UiState<out T> {
    data object Loading : UiState<Nothing>()
    data class Success<T>(val data: T) : UiState<T>()
    data class Error(val message: String) : UiState<Nothing>()
}

/** Reads the error body of a failed Retrofit response, falling back to a generic message. */
fun retrofitErrorMessage(code: Int, errorBody: String?): String {
    val parsed = errorBody?.let {
        Regex("\"error\"\\s*:\\s*\"([^\"]*)\"").find(it)?.groupValues?.get(1)
    }
    return parsed ?: "Request failed ($code)"
}
