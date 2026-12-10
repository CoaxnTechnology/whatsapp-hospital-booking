package com.coaxn.hospitallogin.ui.appointments

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val ISO_DATE_FORMAT = SimpleDateFormat("yyyy-MM-dd", Locale.US)
private val FRIENDLY_DATE_FORMAT = SimpleDateFormat("EEE, dd MMM yyyy", Locale.US)
private val DATE_TIME_FORMAT = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US)

fun formatFriendlyDate(iso: String): String =
    try {
        FRIENDLY_DATE_FORMAT.format(ISO_DATE_FORMAT.parse(iso.take(10))!!)
    } catch (e: Exception) {
        iso
    }

/** Approximates the web app's hasStarted gate (slot start time vs. now, in the
 * hospital's own timezone) by comparing against the device's local clock —
 * correct for the common case of staff and hospital sharing a timezone. */
fun hasAppointmentStarted(date: String, startTime: String): Boolean =
    try {
        val parsed = DATE_TIME_FORMAT.parse("${date.take(10)} $startTime")
        parsed != null && !parsed.after(Date())
    } catch (e: Exception) {
        true
    }
