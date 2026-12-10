package com.coaxn.hospitallogin.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Multipart
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Part
import retrofit2.http.Path
import retrofit2.http.Query
import okhttp3.MultipartBody

interface ApiService {
    @POST("api/mobile/auth/login")
    suspend fun login(@Body body: LoginRequest): Response<LoginResponse>

    @GET("api/mobile/dashboard")
    suspend fun getDashboard(): Response<DashboardResponse>

    // --- Appointments ---
    @GET("api/mobile/appointments")
    suspend fun listAppointments(
        @Query("date") date: String? = null,
        @Query("dateFrom") dateFrom: String? = null,
        @Query("dateTo") dateTo: String? = null,
        @Query("doctorId") doctorId: String? = null,
        @Query("status") status: String? = null,
        @Query("search") search: String? = null,
        @Query("page") page: Int? = null,
        @Query("pageSize") pageSize: Int? = null,
    ): Response<PaginatedAppointments>

    @POST("api/mobile/appointments")
    suspend fun createAppointment(@Body body: ManualBookingRequest): Response<AppointmentDto>

    @PATCH("api/mobile/appointments/{id}")
    suspend fun rescheduleAppointment(@Path("id") id: String, @Body body: RescheduleRequest): Response<AppointmentDto>

    @PATCH("api/mobile/appointments/{id}/status")
    suspend fun updateAppointmentStatus(@Path("id") id: String, @Body body: StatusRequest): Response<AppointmentDto>

    // --- Doctors ---
    @GET("api/mobile/doctors")
    suspend fun listDoctors(@Query("page") page: Int? = null, @Query("pageSize") pageSize: Int? = null): Response<PaginatedDoctors>

    @POST("api/mobile/doctors")
    suspend fun createDoctor(@Body body: DoctorRequest): Response<DoctorDto>

    @GET("api/mobile/doctors/{id}")
    suspend fun getDoctor(@Path("id") id: String): Response<DoctorDto>

    @PATCH("api/mobile/doctors/{id}")
    suspend fun updateDoctor(@Path("id") id: String, @Body body: DoctorRequest): Response<DoctorDto>

    @PATCH("api/mobile/doctors/{id}/status")
    suspend fun setDoctorStatus(@Path("id") id: String, @Body body: StatusRequest): Response<Unit>

    @PUT("api/mobile/doctors/{id}/schedule")
    suspend fun saveDoctorSchedule(@Path("id") id: String, @Body body: List<ScheduleEntryRequest>): Response<Unit>

    @POST("api/mobile/doctors/{id}/unavailable-dates")
    suspend fun addUnavailableDate(@Path("id") id: String, @Body body: UnavailableDateRequest): Response<UnavailableDateDto>

    @DELETE("api/mobile/doctors/{id}/unavailable-dates")
    suspend fun removeUnavailableDate(@Path("id") id: String, @Query("entryId") entryId: String): Response<Unit>

    @GET("api/mobile/doctors/{id}/available-slots")
    suspend fun getAvailableSlots(@Path("id") id: String, @Query("date") date: String? = null): Response<AvailableSlotsResponse>

    // --- Patients ---
    @GET("api/mobile/patients")
    suspend fun listPatients(
        @Query("page") page: Int? = null,
        @Query("pageSize") pageSize: Int? = null,
        @Query("search") search: String? = null,
    ): Response<PaginatedPatients>

    @GET("api/mobile/patients/{id}")
    suspend fun getPatient(@Path("id") id: String): Response<PatientDto>

    @PATCH("api/mobile/patients/{id}")
    suspend fun updatePatient(@Path("id") id: String, @Body body: PatientRequest): Response<PatientDto>

    // --- Staff Users ---
    @GET("api/mobile/users")
    suspend fun listUsers(@Query("page") page: Int? = null, @Query("pageSize") pageSize: Int? = null): Response<PaginatedUsers>

    @POST("api/mobile/users")
    suspend fun createUser(@Body body: HospitalUserRequest): Response<UserRecordDto>

    @GET("api/mobile/users/{id}")
    suspend fun getUser(@Path("id") id: String): Response<UserRecordDto>

    @PATCH("api/mobile/users/{id}")
    suspend fun updateUser(@Path("id") id: String, @Body body: HospitalUserRequest): Response<UserRecordDto>

    @PATCH("api/mobile/users/{id}/status")
    suspend fun setUserStatus(@Path("id") id: String, @Body body: StatusRequest): Response<Unit>

    // --- Hospital Settings ---
    @GET("api/mobile/settings/profile")
    suspend fun getHospitalProfile(): Response<HospitalDto>

    @PATCH("api/mobile/settings/profile")
    suspend fun updateHospitalProfile(@Body body: HospitalRequest): Response<HospitalDto>

    @Multipart
    @POST("api/mobile/settings/logo")
    suspend fun uploadLogo(@Part logo: MultipartBody.Part): Response<HospitalDto>

    @DELETE("api/mobile/settings/logo")
    suspend fun removeLogo(): Response<Unit>

    @POST("api/mobile/settings/whatsapp")
    suspend fun connectWhatsapp(@Body body: ConnectWhatsappRequest): Response<WhatsappAccountDto>

    @DELETE("api/mobile/settings/whatsapp")
    suspend fun disconnectWhatsapp(): Response<WhatsappAccountDto>

    @GET("api/mobile/settings/message-templates")
    suspend fun getMessageTemplates(): Response<List<MessageTemplateDto>>

    @PUT("api/mobile/settings/message-templates")
    suspend fun saveMessageTemplate(@Body body: MessageTemplateRequest): Response<Unit>

    @DELETE("api/mobile/settings/message-templates")
    suspend fun resetMessageTemplate(@Query("key") key: String): Response<Unit>

    @GET("api/mobile/settings/custom-menu")
    suspend fun listCustomMenuItems(): Response<List<CustomMenuItemDto>>

    @POST("api/mobile/settings/custom-menu")
    suspend fun createCustomMenuItem(@Body body: CustomMenuItemRequest): Response<CustomMenuItemDto>

    @PATCH("api/mobile/settings/custom-menu/{id}")
    suspend fun updateCustomMenuItem(@Path("id") id: String, @Body body: CustomMenuItemRequest): Response<CustomMenuItemDto>

    @DELETE("api/mobile/settings/custom-menu/{id}")
    suspend fun deleteCustomMenuItem(@Path("id") id: String): Response<Unit>

    // --- Super Admin ---
    @GET("api/mobile/super-admin/overview")
    suspend fun getSuperAdminOverview(): Response<SuperAdminOverviewResponse>

    @GET("api/mobile/super-admin/hospitals")
    suspend fun listHospitals(@Query("page") page: Int? = null, @Query("pageSize") pageSize: Int? = null): Response<PaginatedHospitals>

    @POST("api/mobile/super-admin/hospitals")
    suspend fun createHospital(@Body body: HospitalWithAdminRequest): Response<Unit>

    @GET("api/mobile/super-admin/hospitals/{id}")
    suspend fun getHospitalDetail(@Path("id") id: String): Response<HospitalDetailResponse>

    @PATCH("api/mobile/super-admin/hospitals/{id}")
    suspend fun updateHospitalBySuperAdmin(@Path("id") id: String, @Body body: HospitalRequest): Response<HospitalDto>

    @PATCH("api/mobile/super-admin/hospitals/{id}/status")
    suspend fun setHospitalStatus(@Path("id") id: String, @Body body: HospitalStatusRequest): Response<HospitalDto>

    @POST("api/mobile/super-admin/hospitals/{id}/payment")
    suspend fun recordHospitalPayment(@Path("id") id: String, @Body body: PaymentRequest): Response<HospitalDto>

    @POST("api/mobile/super-admin/hospitals/{id}/expire")
    suspend fun markHospitalExpired(@Path("id") id: String, @Body body: ReasonRequest): Response<HospitalDto>

    @GET("api/mobile/super-admin/whatsapp")
    suspend fun listWhatsappConnections(): Response<List<WhatsappConnectionDto>>
}
