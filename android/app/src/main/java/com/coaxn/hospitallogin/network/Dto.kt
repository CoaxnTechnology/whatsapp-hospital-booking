package com.coaxn.hospitallogin.network

import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class LoginRequest(val email: String, val password: String)

@JsonClass(generateAdapter = true)
data class UserDto(
    val id: String,
    val name: String,
    val email: String,
    val role: String,
    val hospitalId: String?,
    val hospitalName: String?,
)

@JsonClass(generateAdapter = true)
data class LoginResponse(val token: String, val user: UserDto)

@JsonClass(generateAdapter = true)
data class ErrorResponse(val error: String?)

@JsonClass(generateAdapter = true)
data class PatientDto(
    val id: String,
    val hospitalId: String,
    val name: String,
    val mobileNumber: String,
    val age: Int?,
    val gender: String?,
    val createdAt: String,
    val updatedAt: String,
    val appointments: List<AppointmentDto>? = null,
)

@JsonClass(generateAdapter = true)
data class DoctorScheduleDto(
    val id: String,
    val weekday: Int,
    val startTime: String,
    val endTime: String,
    val breakStart: String?,
    val breakEnd: String?,
)

@JsonClass(generateAdapter = true)
data class UnavailableDateDto(
    val id: String,
    val unavailableDate: String,
    val reason: String?,
)

@JsonClass(generateAdapter = true)
data class DoctorCountDto(val appointments: Int)

@JsonClass(generateAdapter = true)
data class DoctorDto(
    val id: String,
    val hospitalId: String,
    val name: String,
    val specialization: String,
    val qualification: String?,
    val profileImageUrl: String?,
    val consultationDuration: Int,
    val fee: String?,
    val status: String,
    val createdAt: String,
    val updatedAt: String,
    val schedules: List<DoctorScheduleDto>? = null,
    val unavailableDates: List<UnavailableDateDto>? = null,
    @Json(name = "_count") val count: DoctorCountDto? = null,
)

@JsonClass(generateAdapter = true)
data class AppointmentDto(
    val id: String,
    val hospitalId: String,
    val patientId: String,
    val doctorId: String,
    val date: String,
    val startTime: String,
    val endTime: String,
    val bookingReference: String,
    val source: String,
    val status: String,
    val notes: String?,
    val createdAt: String,
    val updatedAt: String,
    val doctor: DoctorDto? = null,
    val patient: PatientDto? = null,
)

@JsonClass(generateAdapter = true)
data class PaginatedAppointments(val items: List<AppointmentDto>, val total: Int, val page: Int, val pageSize: Int)

@JsonClass(generateAdapter = true)
data class PaginatedDoctors(val items: List<DoctorDto>, val total: Int, val page: Int, val pageSize: Int)

@JsonClass(generateAdapter = true)
data class PaginatedPatients(val items: List<PatientDto>, val total: Int, val page: Int, val pageSize: Int)

@JsonClass(generateAdapter = true)
data class PaginatedUsers(val items: List<UserRecordDto>, val total: Int, val page: Int, val pageSize: Int)

@JsonClass(generateAdapter = true)
data class UserRecordDto(
    val id: String,
    val hospitalId: String,
    val name: String,
    val email: String,
    val role: String,
    val status: String,
    val createdAt: String,
    val updatedAt: String,
)

@JsonClass(generateAdapter = true)
data class DashboardSummaryDto(
    val total: Int,
    val confirmed: Int,
    val arrived: Int,
    val completed: Int,
    val cancelled: Int,
    val noShow: Int,
)

@JsonClass(generateAdapter = true)
data class TrendPointDto(val date: String, val count: Int)

@JsonClass(generateAdapter = true)
data class DashboardResponse(
    val summary: DashboardSummaryDto,
    val todaysAppointments: List<AppointmentDto>,
    val thisWeekCount: Int,
    val activeDoctorsCount: Int,
    val totalPatientsCount: Int,
    val trend: List<TrendPointDto>,
    val hospitalName: String? = null,
    val logoUrl: String? = null,
)

@JsonClass(generateAdapter = true)
data class AvailableSlotsResponse(val slots: List<SlotDto>? = null, val dates: List<String>? = null)

@JsonClass(generateAdapter = true)
data class SlotDto(val startTime: String, val endTime: String)

@JsonClass(generateAdapter = true)
data class ManualBookingRequest(
    val doctorId: String,
    val date: String,
    val startTime: String,
    val patientName: String,
    val patientMobile: String,
    val patientAge: Int? = null,
    val patientGender: String? = null,
    val notes: String? = null,
)

@JsonClass(generateAdapter = true)
data class RescheduleRequest(val date: String, val startTime: String)

@JsonClass(generateAdapter = true)
data class StatusRequest(val status: String)

@JsonClass(generateAdapter = true)
data class DoctorRequest(
    val name: String,
    val specialization: String,
    val qualification: String? = null,
    val profileImageUrl: String? = null,
    val consultationDuration: Int,
    val fee: Double? = null,
)

@JsonClass(generateAdapter = true)
data class ScheduleEntryRequest(
    val weekday: Int,
    val startTime: String,
    val endTime: String,
    val breakStart: String? = null,
    val breakEnd: String? = null,
)

@JsonClass(generateAdapter = true)
data class UnavailableDateRequest(val unavailableDate: String, val reason: String? = null)

@JsonClass(generateAdapter = true)
data class PatientRequest(
    val name: String,
    val mobileNumber: String,
    val age: Int? = null,
    val gender: String? = null,
)

@JsonClass(generateAdapter = true)
data class HospitalUserRequest(
    val name: String,
    val email: String,
    val role: String,
    val password: String? = null,
)

@JsonClass(generateAdapter = true)
data class WhatsappAccountDto(
    val phoneNumber: String?,
    val phoneNumberId: String?,
    val wabaId: String?,
    val businessId: String?,
    val status: String,
    val lastConnectedAt: String?,
)

@JsonClass(generateAdapter = true)
data class ConnectWhatsappRequest(
    val wabaId: String,
    val phoneNumberId: String,
    val businessId: String,
    val phoneNumber: String,
    val accessToken: String,
)

@JsonClass(generateAdapter = true)
data class HospitalDto(
    val id: String,
    val name: String,
    val address: String?,
    val contactPerson: String?,
    val email: String?,
    val phone: String?,
    val logoUrl: String?,
    val timezone: String,
    val status: String,
    val subscriptionStatus: String,
    val trialEndsAt: String?,
    val subscriptionEndsAt: String?,
    val createdAt: String,
    val updatedAt: String,
    val whatsappAccount: WhatsappAccountDto? = null,
    @Json(name = "_count") val count: HospitalCountDto? = null,
    val needsAttentionPriority: Int? = null,
)

@JsonClass(generateAdapter = true)
data class HospitalCountDto(val doctors: Int, val appointments: Int)

@JsonClass(generateAdapter = true)
data class HospitalRequest(
    val name: String,
    val address: String? = null,
    val contactPerson: String? = null,
    val email: String? = null,
    val phone: String? = null,
    val timezone: String,
)

@JsonClass(generateAdapter = true)
data class HospitalWithAdminRequest(
    val name: String,
    val address: String? = null,
    val contactPerson: String? = null,
    val email: String? = null,
    val phone: String? = null,
    val timezone: String,
    val adminName: String,
    val adminEmail: String,
    val adminPassword: String,
    val trialDays: Int,
)

@JsonClass(generateAdapter = true)
data class PaginatedHospitals(
    val items: List<HospitalDto>,
    val total: Int,
    val page: Int,
    val pageSize: Int,
    val attentionCount: Int,
)

@JsonClass(generateAdapter = true)
data class HospitalLifecycleEventDto(
    val id: String,
    val type: String,
    val reason: String?,
    val changedAt: String? = null,
    val createdAt: String? = null,
)

@JsonClass(generateAdapter = true)
data class HospitalDetailResponse(val hospital: HospitalDto, val events: List<HospitalLifecycleEventDto>)

@JsonClass(generateAdapter = true)
data class HospitalStatusRequest(val status: String, val reason: String)

@JsonClass(generateAdapter = true)
data class ReasonRequest(val reason: String)

@JsonClass(generateAdapter = true)
data class PaymentRequest(val notes: String)

@JsonClass(generateAdapter = true)
data class PlatformMetricsDto(
    val totalHospitals: Int,
    val activeHospitals: Int,
    val suspendedHospitals: Int,
    val totalAppointments: Int,
    val totalDoctors: Int,
    val totalPatients: Int,
    val hospitalsThisMonth: Int,
)

@JsonClass(generateAdapter = true)
data class TopHospitalDto(val hospitalId: String, val name: String, val appointmentCount: Int)

@JsonClass(generateAdapter = true)
data class SuperAdminOverviewResponse(
    val metrics: PlatformMetricsDto,
    val trend: List<TrendPointDto>,
    val topHospitals: List<TopHospitalDto>,
)

@JsonClass(generateAdapter = true)
data class WhatsappConnectionDto(
    val id: String,
    val name: String,
    val status: String,
    val subscriptionStatus: String,
    val trialEndsAt: String?,
    val subscriptionEndsAt: String?,
    val whatsappAccount: WhatsappAccountDto?,
    val messageCount: Int,
)

@JsonClass(generateAdapter = true)
data class CustomMenuItemDto(
    val id: String,
    val title: String,
    val replyMessage: String,
)

@JsonClass(generateAdapter = true)
data class CustomMenuItemRequest(val title: String, val replyMessage: String)

@JsonClass(generateAdapter = true)
data class MessageTemplateRequest(val key: String, val body: String)

@JsonClass(generateAdapter = true)
data class MessageTemplateDto(
    val key: String,
    val label: String,
    val variables: List<String>,
    val body: String,
    val isCustomized: Boolean,
)
