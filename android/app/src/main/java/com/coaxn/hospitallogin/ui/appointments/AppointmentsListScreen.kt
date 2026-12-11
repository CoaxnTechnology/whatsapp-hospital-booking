package com.coaxn.hospitallogin.ui.appointments

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Event
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.PollWhileVisible
import com.coaxn.hospitallogin.ui.common.RefreshOnResume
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
    RefreshOnResume(viewModel::reloadOnResume)
    PollWhileVisible { viewModel.load(silent = true) }

    var selectedRange by remember { mutableStateOf(QuickRange.ALL) }
    var search by remember { mutableStateOf("") }
    var showFilterSheet by remember { mutableStateOf(false) }
    var selectedAppointment by remember { mutableStateOf<AppointmentDto?>(null) }

    val activeFilterCount = listOfNotNull(filters.doctorId, filters.status).size +
        (if (selectedRange != QuickRange.ALL) 1 else 0)

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = onAddAppointment) { Icon(Icons.Filled.Add, contentDescription = "New appointment") }
        },
    ) { padding ->
        Column(Modifier.padding(padding).fillMaxSize()) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                OutlinedTextField(
                    value = search,
                    onValueChange = { search = it; viewModel.setSearch(it) },
                    placeholder = {
                        Text(
                            "Search name or mobile",
                            maxLines = 1,
                            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                        )
                    },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    trailingIcon = {
                        if (search.isNotEmpty()) {
                            IconButton(onClick = { search = ""; viewModel.setSearch("") }) {
                                Icon(Icons.Filled.Clear, contentDescription = "Clear search")
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.weight(1f),
                )
                BadgedBox(
                    badge = { if (activeFilterCount > 0) Badge { Text(activeFilterCount.toString()) } },
                ) {
                    OutlinedButton(onClick = { showFilterSheet = true }) {
                        Icon(Icons.Filled.FilterList, contentDescription = "Filters")
                    }
                }
            }

            if (actionError != null) {
                Text(actionError ?: "", color = MaterialTheme.colorScheme.error, modifier = Modifier.padding(horizontal = 16.dp))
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

    if (showFilterSheet) {
        FilterSheet(
            doctors = doctors,
            selectedRange = selectedRange,
            selectedDoctorId = filters.doctorId,
            selectedStatus = filters.status,
            onDismiss = { showFilterSheet = false },
            onApply = { range, doctorId, status ->
                selectedRange = range
                val (from, to) = rangeFor(range)
                viewModel.setFilters(filters.copy(date = null, dateFrom = from, dateTo = to, doctorId = doctorId, status = status))
                showFilterSheet = false
            },
            onClear = {
                selectedRange = QuickRange.ALL
                viewModel.setFilters(filters.copy(date = null, dateFrom = null, dateTo = null, doctorId = null, status = null))
                showFilterSheet = false
            },
        )
    }

    selectedAppointment?.let { appt ->
        AppointmentActionDialog(
            appointment = appt,
            viewModel = viewModel,
            onDismiss = { selectedAppointment = null },
            onStatusChange = { status -> viewModel.updateStatus(appt.id, status); selectedAppointment = null },
            onReschedule = { date, time -> viewModel.reschedule(appt.id, date, time) { selectedAppointment = null } },
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun FilterSheet(
    doctors: List<DoctorDto>,
    selectedRange: QuickRange,
    selectedDoctorId: String?,
    selectedStatus: String?,
    onDismiss: () -> Unit,
    onApply: (QuickRange, String?, String?) -> Unit,
    onClear: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState()
    var range by remember { mutableStateOf(selectedRange) }
    var doctorId by remember { mutableStateOf(selectedDoctorId) }
    var status by remember { mutableStateOf(selectedStatus) }
    var doctorMenuExpanded by remember { mutableStateOf(false) }
    var statusMenuExpanded by remember { mutableStateOf(false) }

    val doctorName = doctors.find { it.id == doctorId }?.name ?: "All doctors"
    val statusName = status?.replace("_", " ") ?: "All statuses"

    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheetState) {
        Column(Modifier.padding(horizontal = 20.dp).padding(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text("Filters", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)

            Text("Date range", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            @OptIn(ExperimentalLayoutApi::class)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                QuickRange.entries.forEach { r ->
                    FilterChip(selected = range == r, onClick = { range = r }, label = { Text(r.label) })
                }
            }

            Text("Doctor", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            ExposedDropdownMenuBox(expanded = doctorMenuExpanded, onExpandedChange = { doctorMenuExpanded = it }) {
                OutlinedTextField(
                    value = doctorName,
                    onValueChange = {},
                    readOnly = true,
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = doctorMenuExpanded) },
                    modifier = Modifier.fillMaxWidth().menuAnchor(),
                )
                DropdownMenu(expanded = doctorMenuExpanded, onDismissRequest = { doctorMenuExpanded = false }) {
                    DropdownMenuItem(text = { Text("All doctors") }, onClick = { doctorId = null; doctorMenuExpanded = false })
                    doctors.forEach { doctor ->
                        DropdownMenuItem(text = { Text(doctor.name) }, onClick = { doctorId = doctor.id; doctorMenuExpanded = false })
                    }
                }
            }

            Text("Status", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            ExposedDropdownMenuBox(expanded = statusMenuExpanded, onExpandedChange = { statusMenuExpanded = it }) {
                OutlinedTextField(
                    value = statusName,
                    onValueChange = {},
                    readOnly = true,
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = statusMenuExpanded) },
                    modifier = Modifier.fillMaxWidth().menuAnchor(),
                )
                DropdownMenu(expanded = statusMenuExpanded, onDismissRequest = { statusMenuExpanded = false }) {
                    DropdownMenuItem(text = { Text("All statuses") }, onClick = { status = null; statusMenuExpanded = false })
                    STATUSES.forEach { s ->
                        DropdownMenuItem(text = { Text(s.replace("_", " ")) }, onClick = { status = s; statusMenuExpanded = false })
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth().padding(top = 8.dp)) {
                OutlinedButton(onClick = onClear, modifier = Modifier.weight(1f)) { Text("Clear") }
                Button(onClick = { onApply(range, doctorId, status) }, modifier = Modifier.weight(1f)) { Text("Apply") }
            }
        }
    }
}

@Composable
private fun AppointmentRow(appointment: AppointmentDto, onClick: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        onClick = onClick,
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(14.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier.size(44.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = androidx.compose.ui.Alignment.Center,
            ) {
                Icon(Icons.Filled.Event, contentDescription = null, tint = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.size(20.dp))
            }
            Column(Modifier.weight(1f)) {
                Text(
                    appointment.patient?.name ?: "Unknown patient",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                )
                Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Icon(Icons.Filled.Schedule, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(13.dp))
                    Text(
                        "${appointment.date.take(10)} · ${appointment.startTime}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                    )
                }
                if (appointment.doctor?.name != null) {
                    Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        Icon(Icons.Filled.MedicalServices, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(13.dp))
                        Text(
                            appointment.doctor.name,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                        )
                    }
                }
            }
            StatusChip(appointment.status)
            Icon(
                Icons.Filled.ChevronRight,
                contentDescription = "Manage",
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(start = 2.dp).size(20.dp),
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
private fun AppointmentActionDialog(
    appointment: AppointmentDto,
    viewModel: AppointmentsListViewModel,
    onDismiss: () -> Unit,
    onStatusChange: (String) -> Unit,
    onReschedule: (String, String) -> Unit,
) {
    val isFinal = appointment.status == "CANCELLED" || appointment.status == "COMPLETED"
    val hasStarted = hasAppointmentStarted(appointment.date, appointment.startTime)

    var mode by remember { mutableStateOf("actions") } // actions | reschedule | confirmCancel

    val rescheduleDatesState by viewModel.rescheduleDates.collectAsState()
    val rescheduleSlotsState by viewModel.rescheduleSlots.collectAsState()
    var dateMenuExpanded by remember { mutableStateOf(false) }
    var newDate by remember { mutableStateOf<String?>(null) }
    var newSlot by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(mode) {
        if (mode == "reschedule") {
            viewModel.loadRescheduleDates(appointment.doctorId)
            viewModel.resetRescheduleSlots()
            newDate = null
            newSlot = null
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(appointment.patient?.name ?: "Appointment") },
        text = {
            when {
                isFinal -> {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        StatusChip(appointment.status)
                        Text(
                            "This appointment is finalized — no further actions are available.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                mode == "confirmCancel" -> {
                    Text("Cancel this appointment? This frees the slot for other patients and can't be undone from here.")
                }
                mode == "reschedule" -> {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            "Currently: ${appointment.date.take(10)} at ${appointment.startTime}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        ExposedDropdownMenuBox(expanded = dateMenuExpanded, onExpandedChange = { dateMenuExpanded = it }) {
                            OutlinedTextField(
                                value = newDate?.let { formatFriendlyDate(it) } ?: "Select a new date",
                                onValueChange = {},
                                readOnly = true,
                                label = { Text("New date") },
                                trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = dateMenuExpanded) },
                                modifier = Modifier.fillMaxWidth().menuAnchor(),
                            )
                            DropdownMenu(expanded = dateMenuExpanded, onDismissRequest = { dateMenuExpanded = false }) {
                                when (val s = rescheduleDatesState) {
                                    is UiState.Loading -> DropdownMenuItem(text = { Text("Loading…") }, onClick = {}, enabled = false)
                                    is UiState.Error -> DropdownMenuItem(text = { Text(s.message) }, onClick = {}, enabled = false)
                                    is UiState.Success -> {
                                        if (s.data.isEmpty()) {
                                            DropdownMenuItem(text = { Text("No available dates") }, onClick = {}, enabled = false)
                                        } else {
                                            s.data.forEach { date ->
                                                DropdownMenuItem(
                                                    text = { Text(formatFriendlyDate(date)) },
                                                    onClick = {
                                                        newDate = date
                                                        newSlot = null
                                                        dateMenuExpanded = false
                                                        viewModel.loadRescheduleSlots(appointment.doctorId, date)
                                                    },
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        when (val s = rescheduleSlotsState) {
                            is UiState.Loading -> Text("Loading available times…")
                            is UiState.Error -> Text(s.message, color = MaterialTheme.colorScheme.error)
                            is UiState.Success -> {
                                if (newDate != null && s.data.isEmpty()) {
                                    Text("No times available on this date.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                                } else if (s.data.isNotEmpty()) {
                                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        s.data.forEach { slot ->
                                            FilterChip(
                                                selected = newSlot == slot.startTime,
                                                onClick = { newSlot = slot.startTime },
                                                label = { Text(slot.startTime) },
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                else -> {
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        StatusChip(appointment.status)
                        HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
                        if (appointment.status != "ARRIVED") {
                            ActionRow(
                                label = if (hasStarted) "Mark arrived" else "Available from ${appointment.startTime}",
                                enabled = hasStarted,
                                onClick = { onStatusChange("ARRIVED") },
                            )
                        }
                        ActionRow(
                            label = if (hasStarted) "Mark completed" else "Available from ${appointment.startTime}",
                            enabled = hasStarted,
                            onClick = { onStatusChange("COMPLETED") },
                        )
                        ActionRow(
                            label = if (hasStarted) "Mark no-show" else "Available from ${appointment.startTime}",
                            enabled = hasStarted,
                            onClick = { onStatusChange("NO_SHOW") },
                        )
                        ActionRow(label = "Reschedule", enabled = true, onClick = { mode = "reschedule" })
                        ActionRow(label = "Cancel appointment", enabled = true, destructive = true, onClick = { mode = "confirmCancel" })
                    }
                }
            }
        },
        confirmButton = {
            when (mode) {
                "reschedule" -> {
                    val date = newDate
                    val slot = newSlot
                    TextButton(
                        onClick = { if (date != null && slot != null) onReschedule(date, slot) },
                        enabled = date != null && slot != null,
                    ) { Text("Save") }
                }
                "confirmCancel" -> {
                    TextButton(onClick = { onStatusChange("CANCELLED") }) { Text("Yes, cancel") }
                }
                else -> {}
            }
        },
        dismissButton = {
            TextButton(onClick = { if (mode == "actions" || isFinal) onDismiss() else mode = "actions" }) {
                Text(if (mode == "actions" || isFinal) "Close" else "Back")
            }
        },
    )
}

@Composable
private fun ActionRow(label: String, enabled: Boolean, destructive: Boolean = false, onClick: () -> Unit) {
    TextButton(
        onClick = onClick,
        enabled = enabled,
        colors = if (destructive) {
            ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error)
        } else {
            ButtonDefaults.textButtonColors()
        },
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(label)
        }
    }
}
