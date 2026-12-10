package com.coaxn.hospitallogin.ui.doctors

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Delete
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.network.UnavailableDateDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

private val WEEKDAY_LABELS = listOf("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")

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

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item { Text("Details", style = MaterialTheme.typography.titleMedium) }
        item { OutlinedTextField(name, { name = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = isAdmin) }
        item { OutlinedTextField(specialization, { specialization = it }, label = { Text("Specialization") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = isAdmin) }
        item { OutlinedTextField(qualification, { qualification = it }, label = { Text("Qualification") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = isAdmin) }
        item { OutlinedTextField(duration, { duration = it.filter(Char::isDigit) }, label = { Text("Consultation duration (min)") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = isAdmin) }
        item { OutlinedTextField(fee, { fee = it }, label = { Text("Fee") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = isAdmin) }

        if (isAdmin) {
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = {
                            viewModel.updateInfo(doctorId, name, specialization, qualification.ifBlank { null }, duration.toIntOrNull() ?: doctor.consultationDuration, fee.toDoubleOrNull())
                        },
                    ) { Text("Save details") }
                    OutlinedButton(
                        onClick = { viewModel.setStatus(doctorId, if (doctor.status == "ACTIVE") "INACTIVE" else "ACTIVE") },
                    ) { Text(if (doctor.status == "ACTIVE") "Deactivate" else "Activate") }
                }
            }
        }

        if (actionError != null) {
            item { Text(actionError, color = MaterialTheme.colorScheme.error) }
        }

        item {
            HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
            Text("Weekly schedule", style = MaterialTheme.typography.titleMedium)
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
                Button(onClick = { viewModel.saveSchedule(doctorId, rows.value) }, modifier = Modifier.fillMaxWidth()) {
                    Text("Save schedule")
                }
            }
        }

        item {
            HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
            Text("Unavailable dates", style = MaterialTheme.typography.titleMedium)
        }

        val unavailableDates = doctor.unavailableDates.orEmpty()
        if (unavailableDates.isEmpty()) {
            item { Text("No unavailable dates set.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
        } else {
            items(unavailableDates) { entry -> UnavailableDateRow(entry, isAdmin) { viewModel.removeUnavailableDate(doctorId, entry.id) } }
        }

        if (isAdmin) {
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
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
            }
            item {
                Button(
                    onClick = {
                        if (newUnavailableDate.isNotBlank()) {
                            viewModel.addUnavailableDate(doctorId, newUnavailableDate, newUnavailableReason.ifBlank { null })
                            newUnavailableDate = ""
                            newUnavailableReason = ""
                        }
                    },
                    enabled = newUnavailableDate.isNotBlank(),
                ) { Text("Add unavailable date") }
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
    Card(modifier = Modifier.fillMaxWidth()) {
        androidx.compose.foundation.layout.Column(Modifier.padding(12.dp)) {
            Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                Switch(checked = row.enabled, onCheckedChange = { onChange(row.copy(enabled = it)) }, enabled = enabled)
                Text(WEEKDAY_LABELS[row.weekday], modifier = Modifier.padding(start = 8.dp))
            }
            if (row.enabled) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(row.startTime, { onChange(row.copy(startTime = it)) }, label = { Text("Start") }, modifier = Modifier.fillMaxWidth(0.5f), singleLine = true, enabled = enabled)
                    OutlinedTextField(row.endTime, { onChange(row.copy(endTime = it)) }, label = { Text("End") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = enabled)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(row.breakStart, { onChange(row.copy(breakStart = it)) }, label = { Text("Break start") }, modifier = Modifier.fillMaxWidth(0.5f), singleLine = true, enabled = enabled)
                    OutlinedTextField(row.breakEnd, { onChange(row.copy(breakEnd = it)) }, label = { Text("Break end") }, modifier = Modifier.fillMaxWidth(), singleLine = true, enabled = enabled)
                }
            }
        }
    }
}

@Composable
private fun UnavailableDateRow(entry: UnavailableDateDto, isAdmin: Boolean, onRemove: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Row(Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            androidx.compose.foundation.layout.Column(Modifier.fillMaxWidth(0.85f)) {
                Text(entry.unavailableDate, style = MaterialTheme.typography.titleSmall)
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
