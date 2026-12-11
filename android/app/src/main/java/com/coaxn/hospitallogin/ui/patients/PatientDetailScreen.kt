package com.coaxn.hospitallogin.ui.patients

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.ui.common.EmptyState
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.StatusChip
import com.coaxn.hospitallogin.ui.common.UiState
import com.coaxn.hospitallogin.ui.common.Validators
import com.coaxn.hospitallogin.ui.settings.SectionCard

@Composable
fun PatientDetailScreen(patientId: String, viewModel: PatientDetailViewModel = viewModel()) {
    val state by viewModel.state.collectAsState()
    val saveError by viewModel.saveError.collectAsState()

    LaunchedEffect(patientId) { viewModel.load(patientId) }

    when (val s = state) {
        is UiState.Loading -> FullScreenLoading()
        is UiState.Error -> FullScreenError(s.message, onRetry = { viewModel.load(patientId) })
        is UiState.Success -> {
            var name by remember(s.data.id) { mutableStateOf(s.data.name) }
            var mobile by remember(s.data.id) { mutableStateOf(s.data.mobileNumber) }
            var age by remember(s.data.id) { mutableStateOf(s.data.age?.toString() ?: "") }
            var gender by remember(s.data.id) { mutableStateOf(s.data.gender ?: "") }
            var nameError by remember(s.data.id) { mutableStateOf<String?>(null) }
            var mobileError by remember(s.data.id) { mutableStateOf<String?>(null) }
            var ageError by remember(s.data.id) { mutableStateOf<String?>(null) }

            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                item {
                    Column {
                        Text("Patient details", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                        Text(
                            "Edit this patient's profile information.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }

                item {
                    SectionCard("Profile") {
                        saveError?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                        OutlinedTextField(
                            name,
                            { name = it; nameError = null },
                            label = { Text("Name") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            isError = nameError != null,
                            supportingText = { nameError?.let { Text(it) } },
                        )
                        OutlinedTextField(
                            mobile,
                            { mobile = it; mobileError = null },
                            label = { Text("Mobile number") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            isError = mobileError != null,
                            supportingText = { mobileError?.let { Text(it) } },
                        )
                        OutlinedTextField(
                            age,
                            { age = it.filter(Char::isDigit); ageError = null },
                            label = { Text("Age") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            isError = ageError != null,
                            supportingText = { ageError?.let { Text(it) } },
                        )
                        OutlinedTextField(gender, { gender = it }, label = { Text("Gender") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                        Button(
                            onClick = {
                                nameError = Validators.required(name, "Name")
                                mobileError = Validators.phone(mobile)
                                ageError = Validators.ageRange(age)
                                if (nameError == null && mobileError == null && ageError == null) {
                                    viewModel.save(patientId, name, mobile, age.toIntOrNull(), gender.ifBlank { null })
                                }
                            },
                            modifier = Modifier.fillMaxWidth(),
                        ) { Text("Save changes") }
                    }
                }

                item {
                    Text("Appointment history", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                }

                val appointments = s.data.appointments.orEmpty()
                if (appointments.isEmpty()) {
                    item { EmptyState("No appointments yet.") }
                } else {
                    items(appointments) { appt -> AppointmentHistoryRow(appt) }
                }
            }
        }
    }
}

@Composable
private fun AppointmentHistoryRow(appointment: AppointmentDto) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(14.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column {
                Text(
                    "${appointment.date.take(10)} · ${appointment.startTime}",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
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
