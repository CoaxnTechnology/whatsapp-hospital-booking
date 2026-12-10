package com.coaxn.hospitallogin.ui.nav

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.EventAvailable
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SpaceDashboard
import androidx.compose.material.icons.filled.Chat
import androidx.compose.ui.graphics.vector.ImageVector

data class Destination(val route: String, val label: String, val icon: ImageVector)

object Routes {
    const val DASHBOARD = "dashboard"
    const val APPOINTMENTS = "appointments"
    const val PATIENTS = "patients"
    const val PATIENT_DETAIL = "patients/{patientId}"
    const val DOCTORS = "doctors"
    const val DOCTOR_DETAIL = "doctors/{doctorId}"
    const val NEW_DOCTOR = "doctors/new"
    const val NEW_APPOINTMENT = "appointments/new"
    const val USERS = "users"
    const val USER_DETAIL = "users/{userId}"
    const val NEW_USER = "users/new"
    const val SETTINGS = "settings"
    const val SETTINGS_WHATSAPP = "settings/whatsapp"
    const val SETTINGS_TEMPLATES = "settings/templates"
    const val SETTINGS_CUSTOM_MENU = "settings/custom-menu"
    const val SUPER_OVERVIEW = "super/overview"
    const val SUPER_HOSPITALS = "super/hospitals"
    const val SUPER_HOSPITAL_DETAIL = "super/hospitals/{hospitalId}"
    const val NEW_HOSPITAL = "super/hospitals/new"
    const val SUPER_WHATSAPP = "super/whatsapp"

    fun patientDetail(id: String) = "patients/$id"
    fun doctorDetail(id: String) = "doctors/$id"
    fun userDetail(id: String) = "users/$id"
    fun superHospitalDetail(id: String) = "super/hospitals/$id"
}

fun destinationsForRole(role: String): List<Destination> = when (role) {
    "SUPER_ADMIN" -> listOf(
        Destination(Routes.SUPER_OVERVIEW, "Overview", Icons.Filled.SpaceDashboard),
        Destination(Routes.SUPER_HOSPITALS, "Hospitals", Icons.Filled.LocalHospital),
        Destination(Routes.SUPER_WHATSAPP, "WhatsApp", Icons.Filled.Chat),
    )
    "HOSPITAL_ADMIN" -> listOf(
        Destination(Routes.DASHBOARD, "Home", Icons.Filled.SpaceDashboard),
        Destination(Routes.APPOINTMENTS, "Appts", Icons.Filled.EventAvailable),
        Destination(Routes.PATIENTS, "Patients", Icons.Filled.People),
        Destination(Routes.DOCTORS, "Doctors", Icons.Filled.MedicalServices),
        Destination(Routes.USERS, "Staff", Icons.Filled.Badge),
        Destination(Routes.SETTINGS, "Settings", Icons.Filled.Settings),
    )
    else -> listOf(
        Destination(Routes.DASHBOARD, "Home", Icons.Filled.SpaceDashboard),
        Destination(Routes.APPOINTMENTS, "Appts", Icons.Filled.EventAvailable),
        Destination(Routes.PATIENTS, "Patients", Icons.Filled.People),
        Destination(Routes.DOCTORS, "Doctors", Icons.Filled.MedicalServices),
    )
}

fun startRouteForRole(role: String): String = when (role) {
    "SUPER_ADMIN" -> Routes.SUPER_OVERVIEW
    else -> Routes.DASHBOARD
}
