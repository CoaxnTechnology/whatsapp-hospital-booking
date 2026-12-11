package com.coaxn.hospitallogin.ui.appointments

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.Validators
import com.coaxn.hospitallogin.ui.settings.SectionCard

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun NewAppointmentScreen(onBooked: () -> Unit, viewModel: NewAppointmentViewModel = viewModel()) {
    val doctors by viewModel.doctors.collectAsState()
    val datesState by viewModel.dates.collectAsState()
    val slotsState by viewModel.slots.collectAsState()
    val error by viewModel.error.collectAsState()
    val created by viewModel.created.collectAsState()

    LaunchedEffect(created) { if (created) onBooked() }

    var doctorMenuExpanded by remember { mutableStateOf(false) }
    var dateMenuExpanded by remember { mutableStateOf(false) }
    var selectedDoctor by remember { mutableStateOf<DoctorDto?>(null) }
    var selectedDate by remember { mutableStateOf<String?>(null) }
    var selectedSlot by remember { mutableStateOf<String?>(null) }
    var patientName by remember { mutableStateOf("") }
    var patientMobile by remember { mutableStateOf("") }
    var patientAge by remember { mutableStateOf("") }
    var patientGender by remember { mutableStateOf("") }
    var notes by remember { mutableStateOf("") }
    var nameError by remember { mutableStateOf<String?>(null) }
    var mobileError by remember { mutableStateOf<String?>(null) }
    var ageError by remember { mutableStateOf<String?>(null) }

    LazyColumn(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Column {
                Text("New Appointment", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Book a slot for a patient.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            SectionCard("Schedule") {
                ExposedDropdownMenuBox(expanded = doctorMenuExpanded, onExpandedChange = { doctorMenuExpanded = it }) {
                    OutlinedTextField(
                        value = selectedDoctor?.name ?: "Select a doctor",
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Doctor") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = doctorMenuExpanded) },
                        modifier = Modifier.fillMaxWidth().menuAnchor(),
                    )
                    DropdownMenu(expanded = doctorMenuExpanded, onDismissRequest = { doctorMenuExpanded = false }) {
                        doctors.forEach { doctor ->
                            DropdownMenuItem(
                                text = { Text("${doctor.name} (${doctor.specialization})") },
                                onClick = {
                                    selectedDoctor = doctor
                                    doctorMenuExpanded = false
                                    selectedDate = null
                                    selectedSlot = null
                                    viewModel.loadDates(doctor.id)
                                },
                            )
                        }
                    }
                }

                ExposedDropdownMenuBox(expanded = dateMenuExpanded, onExpandedChange = { if (selectedDoctor != null) dateMenuExpanded = it }) {
                    OutlinedTextField(
                        value = selectedDate?.let { formatFriendlyDate(it) } ?: "Select a date",
                        onValueChange = {},
                        readOnly = true,
                        enabled = selectedDoctor != null,
                        label = { Text("Date") },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = dateMenuExpanded) },
                        modifier = Modifier.fillMaxWidth().menuAnchor(),
                    )
                    DropdownMenu(expanded = dateMenuExpanded, onDismissRequest = { dateMenuExpanded = false }) {
                        when (val s = datesState) {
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
                                                selectedDate = date
                                                selectedSlot = null
                                                dateMenuExpanded = false
                                                selectedDoctor?.let { viewModel.loadSlots(it.id, date) }
                                            },
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                when (val s = slotsState) {
                    is UiState.Loading -> Text("Loading available slots…")
                    is UiState.Error -> Text(s.message, color = MaterialTheme.colorScheme.error)
                    is UiState.Success -> {
                        if (selectedDate == null) {
                            Text("")
                        } else if (s.data.isEmpty()) {
                            Text("No slots available for this date.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                        } else {
                            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                s.data.forEach { slot ->
                                    FilterChip(
                                        selected = selectedSlot == slot.startTime,
                                        onClick = { selectedSlot = slot.startTime },
                                        label = { Text(slot.startTime) },
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            SectionCard("Patient details") {
                error?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                OutlinedTextField(
                    patientName, { patientName = it; nameError = null },
                    label = { Text("Name") },
                    isError = nameError != null,
                    supportingText = { nameError?.let { Text(it) } },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                )
                OutlinedTextField(
                    patientMobile, { patientMobile = it; mobileError = null },
                    label = { Text("Mobile number") },
                    isError = mobileError != null,
                    supportingText = { mobileError?.let { Text(it) } },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                )
                OutlinedTextField(
                    patientAge, { patientAge = it.filter(Char::isDigit); ageError = null },
                    label = { Text("Age") },
                    isError = ageError != null,
                    supportingText = { ageError?.let { Text(it) } },
                    modifier = Modifier.fillMaxWidth(), singleLine = true,
                )
                OutlinedTextField(patientGender, { patientGender = it }, label = { Text("Gender") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                OutlinedTextField(notes, { notes = it }, label = { Text("Notes") }, modifier = Modifier.fillMaxWidth())

                val doctor = selectedDoctor
                val date = selectedDate
                val slot = selectedSlot
                Button(
                    onClick = {
                        nameError = Validators.required(patientName, "Name")
                        mobileError = Validators.phone(patientMobile)
                        ageError = Validators.ageRange(patientAge)
                        if (doctor != null && date != null && slot != null && nameError == null && mobileError == null && ageError == null) {
                            viewModel.book(doctor.id, date, slot, patientName, patientMobile.trim(), patientAge.toIntOrNull(), patientGender.ifBlank { null }, notes.ifBlank { null })
                        }
                    },
                    enabled = doctor != null && date != null && slot != null,
                    modifier = Modifier.fillMaxWidth(),
                ) { Text("Book appointment") }
            }
        }
    }
}
