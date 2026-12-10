package com.coaxn.hospitallogin.ui.appointments

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Card
import androidx.compose.material3.ExperimentalMaterial3Api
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
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

private val STATUSES = listOf("CONFIRMED", "ARRIVED", "COMPLETED", "CANCELLED", "NO_SHOW")

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppointmentsListScreen(onAddAppointment: () -> Unit, viewModel: AppointmentsListViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    val filters by viewModel.filters.collectAsState()
    val actionError by viewModel.actionError.collectAsState()
    var dateFilter by remember { mutableStateOf("") }
    var selectedAppointment by remember { mutableStateOf<AppointmentDto?>(null) }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = onAddAppointment) { Icon(Icons.Filled.Add, contentDescription = "New appointment") }
        },
    ) { padding ->
        Column(Modifier.padding(padding).fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = dateFilter,
                onValueChange = {
                    dateFilter = it
                    viewModel.setFilters(filters.copy(date = it.ifBlank { null }))
                },
                label = { Text("Filter by date (YYYY-MM-DD)") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
            )

            if (actionError != null) {
                Text(actionError ?: "", color = MaterialTheme.colorScheme.error)
            }

            when (val s = state) {
                is UiState.Loading -> FullScreenLoading()
                is UiState.Error -> FullScreenError(s.message, onRetry = viewModel::load)
                is UiState.Success -> {
                    if (s.data.isEmpty()) {
                        EmptyState("No appointments match these filters.")
                    } else {
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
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
    Card(modifier = Modifier.fillMaxWidth(), onClick = onClick) {
        Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            Column(Modifier.fillMaxWidth(0.75f)) {
                Text(
                    "${appointment.date.take(10)} ${appointment.startTime} · ${appointment.patient?.name ?: ""}",
                    style = MaterialTheme.typography.titleSmall,
                )
                Text(
                    appointment.doctor?.name ?: "",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            AssistChip(onClick = onClick, label = { Text(appointment.status) })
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
                        TextButton(onClick = { onStatusChange(status) }) { Text(status) }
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
