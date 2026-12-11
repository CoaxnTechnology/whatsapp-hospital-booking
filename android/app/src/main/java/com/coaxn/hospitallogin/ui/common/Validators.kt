package com.coaxn.hospitallogin.ui.common

/** Shared field-validation rules used across every form in the app, so every screen reports the same kind of mistake the same way. */
object Validators {
    private val EMAIL_REGEX = Regex("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")
    private val PHONE_REGEX = Regex("^[+0-9][0-9\\-\\s()]{6,16}$")
    private val TIME_REGEX = Regex("^([01]\\d|2[0-3]):([0-5]\\d)$")

    fun required(value: String, label: String): String? =
        if (value.isBlank()) "$label is required" else null

    fun email(value: String, required: Boolean = true): String? = when {
        value.isBlank() -> if (required) "Email is required" else null
        !EMAIL_REGEX.matches(value.trim()) -> "Enter a valid email address"
        else -> null
    }

    fun phone(value: String, label: String = "Mobile number", required: Boolean = true): String? = when {
        value.isBlank() -> if (required) "$label is required" else null
        !PHONE_REGEX.matches(value.trim()) -> "Enter a valid $label"
        else -> null
    }

    fun minLength(value: String, min: Int, label: String): String? =
        if (value.isNotBlank() && value.length < min) "$label must be at least $min characters" else null

    fun maxLength(value: String, max: Int, label: String): String? =
        if (value.length > max) "$label must be under $max characters" else null

    fun lengthRange(value: String, min: Int, max: Int, label: String): String? = when {
        value.isBlank() -> "$label is required"
        value.length < min -> "$label must be at least $min characters"
        value.length > max -> "$label must be under $max characters"
        else -> null
    }

    fun positiveInt(value: String, label: String, required: Boolean = true): String? {
        if (value.isBlank()) return if (required) "$label is required" else null
        val n = value.toIntOrNull() ?: return "$label must be a number"
        return if (n <= 0) "$label must be greater than zero" else null
    }

    fun intRange(value: String, min: Int, max: Int, label: String, required: Boolean = true): String? {
        if (value.isBlank()) return if (required) "$label is required" else null
        val n = value.toIntOrNull() ?: return "$label must be a number"
        return if (n < min || n > max) "$label must be between $min and $max" else null
    }

    fun ageRange(value: String, min: Int = 0, max: Int = 130): String? {
        if (value.isBlank()) return null
        val n = value.toIntOrNull() ?: return "Age must be a number"
        return if (n < min || n > max) "Age must be between $min and $max" else null
    }

    fun positiveDecimal(value: String, label: String): String? {
        if (value.isBlank()) return null
        val n = value.toDoubleOrNull() ?: return "$label must be a number"
        return if (n < 0) "$label can't be negative" else null
    }

    fun time(value: String, label: String, required: Boolean = true): String? = when {
        value.isBlank() -> if (required) "$label is required" else null
        !TIME_REGEX.matches(value.trim()) -> "Enter $label as HH:MM (e.g. 09:00)"
        else -> null
    }
}
