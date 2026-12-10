package com.coaxn.hospitallogin.ui.appointments

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

private val STATUSES = listOf("CONFIRMED", "ARRIVED", "COMPLETED", "CANCELLED", "NO_SHOW")
private val DAY_FORMAT = SimpleDateFormat("yyyy-MM-dd", Locale.US)

private enum class QuickRange(val label: String) {
    TODAY("Today"),
    TOMORROW("Tomorrow"),
    LAST_7("Last 7 days"),
    THIS_MONTH("This month"),
    ALL("All time"),
}

private fun rangeFor(range: QuickRange): Pair<String?, String?> {
    val cal = Calendar.getInstance()
    return when (range) {
        QuickRange.TODAY -> {
            val d = DAY_FORMAT.format(cal.time)
            d to d
        }
        QuickRange.TOMORROW -> {
            cal.add(Calendar.DAY_OF_MONTH, 1)
            val d = DAY_FORMAT.format(cal.time)
            d to d
        }
        QuickRange.LAST_7 -> {
            val to = DAY_FORMAT.format(cal.time)
            cal.add(Calendar.DAY_OF_MONTH, -6)
            val from = DAY_FORMAT.format(cal.time)
            from to to
        }
        QuickRange.THIS_MONTH -> {
            cal.set(Calendar.DAY_OF_MONTH, 1)
            val from = DAY_FORMAT.format(cal.time)
            cal.add(Calendar.MONTH, 1)
            cal.add(Calendar.DAY_OF_MONTH, -1)
            val to = DAY_FORMAT.format(cal.time)
            from to to
        }
        QuickRange.ALL -> null to null
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppointmentsListScreen(onAddAppointment: () -> Unit, viewModel: AppointmentsListViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    val filters by viewModel.filters.collectAsState()
    val doctors by viewModel.doctors.collectAsState()
    val actionError by viewModel.actionError.collectAsState()

    var selectedRange by remember { mutableStateOf(QuickRange.ALL) }
    var search by remember { mutableStateOf("") }
    var doctorMenuExpanded by remember { mutableStateOf(false) }
    var statusMenuExpanded by remember { mutableStateOf(false) }
    var selectedAppointment by remember { mutableStateOf<AppointmentDto?>(null) }

    val selectedDoctorName = doctors.find { it.id == filters.doctorId }?.name ?: "All doctors"
    val selectedStatusName = filters.status?.replace("_", " ") ?: "All statuses"

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = onAddAppointment) { Icon(Icons.Filled.Add, contentDescription = "New appointment") }
        },
    ) { padding ->
        Column(Modifier.padding(padding).fillMaxSize()) {
            Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = search,
                    onValueChange = { search = it; viewModel.setSearch(it) },
                    placeholder = { Text("Search patient name or mobile") },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )

                Row(
                    modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    QuickRange.entries.forEach { range ->
                        FilterChip(
                            selected = selectedRange == range,
                            onClick = {
                                selectedRange = range
                                val (from, to) = rangeFor(range)
                                viewModel.setFilters(filters.copy(date = null, dateFrom = from, dateTo = to))
                            },
                            label = { Text(range.label) },
                        )
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(modifier = Modifier.weight(1f)) {
                        ExposedDropdownMenuBox(expanded = doctorMenuExpanded, onExpandedChange = { doctorMenuExpanded = it }) {
                            OutlinedTextField(
                                value = selectedDoctorName,
                                onValueChange = {},
                                readOnly = true,
                                textStyle = MaterialTheme.typography.bodyMedium,
                                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = doctorMenuExpanded) },
                                modifier = Modifier.fillMaxWidth().menuAnchor(),
                            )
                            DropdownMenu(expanded = doctorMenuExpanded, onDismissRequest = { doctorMenuExpanded = false }) {
                                DropdownMenuItem(
                                    text = { Text("All doctors") },
                                    onClick = { doctorMenuExpanded = false; viewModel.setFilters(filters.copy(doctorId = null)) },
                                )
                                doctors.forEach { doctor: DoctorDto ->
                                    DropdownMenuItem(
                                        text = { Text(doctor.name) },
                                        onClick = { doctorMenuExpanded = false; viewModel.setFilters(filters.copy(doctorId = doctor.id)) },
                                    )
                                }
                            }
                        }
                    }

                    Box(modifier = Modifier.weight(1f)) {
                        ExposedDropdownMenuBox(expanded = statusMenuExpanded, onExpandedChange = { statusMenuExpanded = it }) {
                            OutlinedTextField(
                                value = selectedStatusName,
                                onValueChange = {},
                                readOnly = true,
                                textStyle = MaterialTheme.typography.bodyMedium,
                                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = statusMenuExpanded) },
                                modifier = Modifier.fillMaxWidth().menuAnchor(),
                            )
                            DropdownMenu(expanded = statusMenuExpanded, onDismissRequest = { statusMenuExpanded = false }) {
                                DropdownMenuItem(
                                    text = { Text("All statuses") },
                                    onClick = { statusMenuExpanded = false; viewModel.setFilters(filters.copy(status = null)) },
                                )
                                STATUSES.forEach { status ->
                                    DropdownMenuItem(
                                        text = { Text(status.replace("_", " ")) },
                                        onClick = { statusMenuExpanded = false; viewModel.setFilters(filters.copy(status = status)) },
                                    )
                                }
                            }
                        }
                    }
                }

                if (actionError != null) {
                    Text(actionError ?: "", color = MaterialTheme.colorScheme.error)
                }
            }

            when (val s = state) {
                is UiState.Loading -> FullScreenLoading()
                is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::load)
                is UiState.Success -> {
                    if (s.data.isEmpty()) {
                        EmptyState("No appointments match these filters.")
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                            contentPadding = androidx.compose.foundation.layout.PaddingValues(bottom = 88.dp),
                        ) {
                            items(s.data) { appt -> AppointmentRow(appt, onClick = { selectedAppointment = appt }) }
                        }
                    }
                }
            }
        }
    }

    selectedAppointment?.let { appt ->
        AppointmentActionDialog(
            appointment = appt,
            onDismiss = { selectedAppointment = null },
            onStatusChange = { status -> viewModel.updateStatus(appt.id, status); selectedAppointment = null },
            onReschedule = { date, time -> viewModel.reschedule(appt.id, date, time); selectedAppointment = null },
        )
    }
}

@Composable
private fun AppointmentRow(appointment: AppointmentDto, onClick: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        onClick = onClick,
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(16.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text(
                    appointment.patient?.name ?: "Unknown patient",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                )
                Text(
                    "${appointment.date.take(10)} · ${appointment.startTime}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    appointment.doctor?.name ?: "",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            StatusChip(appointment.status)
        }
    }
}

@Composable
private fun AppointmentActionDialog(
    appointment: AppointmentDto,
    onDismiss: () -> Unit,
    onStatusChange: (String) -> Unit,
    onReschedule: (String, String) -> Unit,
) {
    var showReschedule by remember { mutableStateOf(false) }
    var newDate by remember { mutableStateOf(appointment.date.take(10)) }
    var newTime by remember { mutableStateOf(appointment.startTime) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(appointment.patient?.name ?: "Appointment") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (!showReschedule) {
                    Text("Change status:")
                    STATUSES.forEach { status ->
                        TextButton(onClick = { onStatusChange(status) }) { Text(status.replace("_", " ")) }
                    }
                    TextButton(onClick = { showReschedule = true }) { Text("Reschedule") }
                } else {
                    OutlinedTextField(newDate, { newDate = it }, label = { Text("Date (YYYY-MM-DD)") }, singleLine = true)
                    OutlinedTextField(newTime, { newTime = it }, label = { Text("Start time (HH:MM)") }, singleLine = true)
                }
            }
        },
        confirmButton = {
            if (showReschedule) {
                TextButton(onClick = { onReschedule(newDate, newTime) }) { Text("Save") }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Close") }
        },
    )
}
