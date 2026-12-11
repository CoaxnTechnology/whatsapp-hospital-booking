package com.coaxn.hospitallogin.ui.doctors

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.EventBusy
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SelectableDates
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.network.UnavailableDateDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.Validators
import com.coaxn.hospitallogin.ui.settings.SectionCard
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

private val WEEKDAY_LABELS = listOf("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")

/** Auto-inserts the ":" as digits are typed, e.g. "1200" -> "12:00", so a time field never needs the user to type the colon themselves. */
private fun formatTimeInput(raw: String): String {
    val digits = raw.filter(Char::isDigit).take(4)
    return if (digits.length <= 2) digits else "${digits.take(2)}:${digits.drop(2)}"
}

private fun isoDateUtc(millis: Long): String {
    val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
    sdf.timeZone = TimeZone.getTimeZone("UTC")
    return sdf.format(Date(millis))
}

private fun startOfTodayUtcMillis(): Long {
    val cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"))
    cal.set(Calendar.HOUR_OF_DAY, 0)
    cal.set(Calendar.MINUTE, 0)
    cal.set(Calendar.SECOND, 0)
    cal.set(Calendar.MILLISECOND, 0)
    return cal.timeInMillis
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DoctorDetailScreen(doctorId: String, isAdmin: Boolean, viewModel: DoctorDetailViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    val actionError by viewModel.actionError.collectAsState()

    LaunchedEffect(doctorId) { viewModel.load(doctorId) }

    when (val s = state) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = { viewModel.load(doctorId) })
        is UiState.Success -> DoctorDetailContent(s.data, doctorId, isAdmin, actionError, viewModel)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DoctorDetailContent(
    doctor: DoctorDto,
    doctorId: String,
    isAdmin: Boolean,
    actionError: String?,
    viewModel: DoctorDetailViewModel,
) {
    var name by remember(doctor.id) { mutableStateOf(doctor.name) }
    var specialization by remember(doctor.id) { mutableStateOf(doctor.specialization) }
    var qualification by remember(doctor.id) { mutableStateOf(doctor.qualification ?: "") }
    var duration by remember(doctor.id) { mutableStateOf(doctor.consultationDuration.toString()) }
    var fee by remember(doctor.id) { mutableStateOf(doctor.fee ?: "") }
    var nameError by remember(doctor.id) { mutableStateOf<String?>(null) }
    var specializationError by remember(doctor.id) { mutableStateOf<String?>(null) }
    var durationError by remember(doctor.id) { mutableStateOf<String?>(null) }
    var feeError by remember(doctor.id) { mutableStateOf<String?>(null) }

    val scheduleByWeekday = (doctor.schedules ?: emptyList()).associateBy { it.weekday }
    val rows = remember(doctor.id) {
        mutableStateOf(
            (0..6).map { weekday ->
                val existing = scheduleByWeekday[weekday]
                ScheduleRow(
                    weekday = weekday,
                    enabled = existing != null,
                    startTime = existing?.startTime ?: "09:00",
                    endTime = existing?.endTime ?: "17:00",
                    breakStart = existing?.breakStart ?: "",
                    breakEnd = existing?.breakEnd ?: "",
                )
            },
        )
    }

    var newUnavailableDate by remember { mutableStateOf("") }
    var newUnavailableReason by remember { mutableStateOf("") }
    var showDatePicker by remember { mutableStateOf(false) }
    var scheduleError by remember(doctor.id) { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(doctor.name, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                StatusChip(doctor.status)
            }
        }

        item {
            SectionCard("Details") {
                actionError?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                OutlinedTextField(
                    name,
                    { name = it; nameError = null },
                    label = { Text("Name") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    enabled = isAdmin,
                    isError = nameError != null,
                    supportingText = { nameError?.let { Text(it) } },
                )
                OutlinedTextField(
                    specialization,
                    { specialization = it; specializationError = null },
                    label = { Text("Specialization") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    enabled = isAdmin,
                    isError = specializationError != null,
                    supportingText = { specializationError?.let { Text(it) } },
                )
                OutlinedTextField(qualification, { qualification = it }, label = { Text("Qualification") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = isAdmin)
                OutlinedTextField(
                    duration,
                    { duration = it.filter(Char::isDigit); durationError = null },
                    label = { Text("Consultation duration (min)") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    enabled = isAdmin,
                    isError = durationError != null,
                    supportingText = { durationError?.let { Text(it) } },
                )
                OutlinedTextField(
                    fee,
                    { fee = it; feeError = null },
                    label = { Text("Fee") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    enabled = isAdmin,
                    isError = feeError != null,
                    supportingText = { feeError?.let { Text(it) } },
                )

                if (isAdmin) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                nameError = Validators.required(name, "Name")
                                specializationError = Validators.required(specialization, "Specialization")
                                durationError = Validators.intRange(duration, 5, 180, "Consultation duration")
                                feeError = Validators.positiveDecimal(fee, "Fee")
                                if (nameError == null && specializationError == null && durationError == null && feeError == null) {
                                    viewModel.updateInfo(doctorId, name, specialization, qualification.ifBlank { null }, duration.toIntOrNull() ?: doctor.consultationDuration, fee.toDoubleOrNull())
                                }
                            },
                        ) { Text("Save details") }
                        OutlinedButton(
                            onClick = { viewModel.setStatus(doctorId, if (doctor.status == "ACTIVE") "INACTIVE" else "ACTIVE") },
                        ) { Text(if (doctor.status == "ACTIVE") "Deactivate" else "Activate") }
                    }
                }
            }
        }

        item {
            Text("Weekly schedule", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        }

        items(rows.value) { row ->
            ScheduleRowEditor(
                row = row,
                enabled = isAdmin,
                onChange = { updated ->
                    rows.value = rows.value.map { if (it.weekday == updated.weekday) updated else it }
                },
            )
        }

        if (isAdmin) {
            item {
                androidx.compose.foundation.layout.Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (scheduleError != null) {
                        Text(scheduleError!!, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                    Button(
                        onClick = {
                            val validated = rows.value.map { row ->
                                if (!row.enabled) {
                                    row.copy(startTimeError = null, endTimeError = null, breakStartError = null, breakEndError = null)
                                } else {
                                    val startErr = Validators.time(row.startTime, "Start time")
                                    val endErr = Validators.time(row.endTime, "End time")
                                    val rangeErr = if (startErr == null && endErr == null && row.startTime >= row.endTime) {
                                        "Start time must be before end time"
                                    } else null
                                    row.copy(
                                        startTimeError = startErr,
                                        endTimeError = endErr ?: rangeErr,
                                        breakStartError = Validators.time(row.breakStart, "Break start", required = false),
                                        breakEndError = Validators.time(row.breakEnd, "Break end", required = false),
                                    )
                                }
                            }
                            rows.value = validated
                            val hasError = validated.any {
                                it.enabled && (it.startTimeError != null || it.endTimeError != null || it.breakStartError != null || it.breakEndError != null)
                            }
                            scheduleError = if (hasError) "Fix the highlighted schedule fields" else null
                            if (!hasError) {
                                viewModel.saveSchedule(doctorId, validated)
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Save schedule")
                    }
                }
            }
        }

        item {
            Text("Unavailable dates", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        }

        val unavailableDates = doctor.unavailableDates.orEmpty()
        if (unavailableDates.isEmpty()) {
            item { Text("No unavailable dates set.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
        } else {
            items(unavailableDates) { entry -> UnavailableDateRow(entry, isAdmin) { viewModel.removeUnavailableDate(doctorId, entry.id) } }
        }

        if (isAdmin) {
            item {
                SectionCard("Add unavailable date") {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedButton(onClick = { showDatePicker = true }, modifier = Modifier.fillMaxWidth(0.5f)) {
                            Icon(Icons.Filled.CalendarMonth, contentDescription = null, modifier = Modifier.padding(end = 8.dp))
                            Text(newUnavailableDate.ifBlank { "Pick date" })
                        }
                        OutlinedTextField(
                            newUnavailableReason,
                            { newUnavailableReason = it },
                            label = { Text("Reason") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                        )
                    }
                    Button(
                        onClick = {
                            if (newUnavailableDate.isNotBlank()) {
                                viewModel.addUnavailableDate(doctorId, newUnavailableDate, newUnavailableReason.ifBlank { null })
                                newUnavailableDate = ""
                                newUnavailableReason = ""
                            }
                        },
                        enabled = newUnavailableDate.isNotBlank(),
                        modifier = Modifier.fillMaxWidth(),
                    ) { Text("Add unavailable date") }
                }
            }
        }
    }

    if (showDatePicker) {
        val datePickerState = rememberDatePickerState(
            initialSelectedDateMillis = startOfTodayUtcMillis(),
            selectableDates = object : SelectableDates {
                override fun isSelectableDate(utcTimeMillis: Long): Boolean =
                    utcTimeMillis >= startOfTodayUtcMillis()
            },
        )
        DatePickerDialog(
            onDismissRequest = { showDatePicker = false },
            confirmButton = {
                TextButton(
                    onClick = {
                        datePickerState.selectedDateMillis?.let { newUnavailableDate = isoDateUtc(it) }
                        showDatePicker = false
                    },
                ) { Text("OK") }
            },
            dismissButton = { TextButton(onClick = { showDatePicker = false }) { Text("Cancel") } },
        ) {
            DatePicker(state = datePickerState)
        }
    }
}

@Composable
private fun ScheduleRowEditor(row: ScheduleRow, enabled: Boolean, onChange: (ScheduleRow) -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        androidx.compose.foundation.layout.Column(Modifier.padding(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Switch(
                    checked = row.enabled,
                    onCheckedChange = {
                        onChange(row.copy(enabled = it, startTimeError = null, endTimeError = null, breakStartError = null, breakEndError = null))
                    },
                    enabled = enabled,
                )
                Text(WEEKDAY_LABELS[row.weekday], fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp))
            }
            if (row.enabled) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        row.startTime,
                        { onChange(row.copy(startTime = formatTimeInput(it), startTimeError = null)) },
                        label = { Text("Start") },
                        placeholder = { Text("HH:MM") },
                        modifier = Modifier.fillMaxWidth(0.5f),
                        singleLine = true,
                        enabled = enabled,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        isError = row.startTimeError != null,
                        supportingText = { row.startTimeError?.let { Text(it) } },
                    )
                    OutlinedTextField(
                        row.endTime,
                        { onChange(row.copy(endTime = formatTimeInput(it), endTimeError = null)) },
                        label = { Text("End") },
                        placeholder = { Text("HH:MM") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                        enabled = enabled,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        isError = row.endTimeError != null,
                        supportingText = { row.endTimeError?.let { Text(it) } },
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        row.breakStart,
                        { onChange(row.copy(breakStart = formatTimeInput(it), breakStartError = null)) },
                        label = { Text("Break start") },
                        placeholder = { Text("HH:MM") },
                        modifier = Modifier.fillMaxWidth(0.5f),
                        singleLine = true,
                        enabled = enabled,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        isError = row.breakStartError != null,
                        supportingText = { row.breakStartError?.let { Text(it) } },
                    )
                    OutlinedTextField(
                        row.breakEnd,
                        { onChange(row.copy(breakEnd = formatTimeInput(it), breakEndError = null)) },
                        label = { Text("Break end") },
                        placeholder = { Text("HH:MM") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                        enabled = enabled,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        isError = row.breakEndError != null,
                        supportingText = { row.breakEndError?.let { Text(it) } },
                    )
                }
            }
        }
    }
}

@Composable
private fun UnavailableDateRow(entry: UnavailableDateDto, isAdmin: Boolean, onRemove: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(14.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier.size(40.dp).clip(CircleShape).background(MaterialTheme.colorScheme.errorContainer),
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Filled.EventBusy, contentDescription = null, tint = MaterialTheme.colorScheme.onErrorContainer, modifier = Modifier.size(18.dp))
            }
            androidx.compose.foundation.layout.Column(Modifier.weight(1f)) {
                Text(entry.unavailableDate, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                entry.reason?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            }
            if (isAdmin) {
                IconButton(onClick = onRemove) {
                    Icon(Icons.Filled.Delete, contentDescription = "Remove")
                }
            }
        }
    }
}
