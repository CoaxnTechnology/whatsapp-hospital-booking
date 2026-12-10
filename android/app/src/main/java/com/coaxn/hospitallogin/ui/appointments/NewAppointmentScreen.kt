package com.coaxn.hospitallogin.ui.appointments

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.Card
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
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.DoctorDto
import com.coaxn.hospitallogin.ui.common.UiState

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun NewAppointmentScreen(onBooked: () -> Unit, viewModel: NewAppointmentViewModel = viewModel()) {
    val doctors by viewModel.doctors.collectAsState()
    val slotsState by viewModel.slots.collectAsState()
    val error by viewModel.error.collectAsState()
    val created by viewModel.created.collectAsState()

    LaunchedEffect(created) { if (created) onBooked() }

    var doctorMenuExpanded by remember { mutableStateOf(false) }
    var selectedDoctor by remember { mutableStateOf<DoctorDto?>(null) }
    var date by remember { mutableStateOf("") }
    var selectedSlot by remember { mutableStateOf<String?>(null) }
    var patientName by remember { mutableStateOf("") }
    var patientMobile by remember { mutableStateOf("") }
    var patientAge by remember { mutableStateOf("") }
    var patientGender by remember { mutableStateOf("") }
    var notes by remember { mutableStateOf("") }

    LazyColumn(modifier = Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Text("New Appointment", style = MaterialTheme.typography.titleLarge) }

        item {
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
                                selectedSlot = null
                                if (date.isNotBlank()) viewModel.loadSlots(doctor.id, date)
                            },
                        )
                    }
                }
            }
        }

        item {
            OutlinedTextField(
                value = date,
                onValueChange = {
                    date = it
                    selectedSlot = null
                    selectedDoctor?.let { d -> if (it.length == 10) viewModel.loadSlots(d.id, it) }
                },
                label = { Text("Date (YYYY-MM-DD)") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
            )
        }

        item {
            when (val s = slotsState) {
                is UiState.Loading -> Text("Loading available slots…")
                is UiState.Error -> Text(s.message, color = MaterialTheme.colorScheme.error)
                is UiState.Success -> {
                    if (s.data.isEmpty()) {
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

        item { Text("Patient details", style = MaterialTheme.typography.titleMedium) }
        item { OutlinedTextField(patientName, { patientName = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth(), singleLine = true) }
        item { OutlinedTextField(patientMobile, { patientMobile = it }, label = { Text("Mobile number") }, modifier = Modifier.fillMaxWidth(), singleLine = true) }
        item { OutlinedTextField(patientAge, { patientAge = it.filter(Char::isDigit) }, label = { Text("Age") }, modifier = Modifier.fillMaxWidth(), singleLine = true) }
        item { OutlinedTextField(patientGender, { patientGender = it }, label = { Text("Gender") }, modifier = Modifier.fillMaxWidth(), singleLine = true) }
        item { OutlinedTextField(notes, { notes = it }, label = { Text("Notes") }, modifier = Modifier.fillMaxWidth()) }

        if (error != null) {
            item { Text(error ?: "", color = MaterialTheme.colorScheme.error) }
        }

        item {
            Button(
                onClick = {
                    val doctor = selectedDoctor
                    val slot = selectedSlot
                    if (doctor != null && slot != null && date.isNotBlank() && patientName.isNotBlank() && patientMobile.isNotBlank()) {
                        viewModel.book(doctor.id, date, slot, patientName, patientMobile, patientAge.toIntOrNull(), patientGender.ifBlank { null }, notes.ifBlank { null })
                    }
                },
                modifier = Modifier.fillMaxWidth(),
            ) { Text("Book appointment") }
        }
    }
}
