package com.coaxn.hospitallogin.ui.patients

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.HorizontalDivider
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
import com.coaxn.hospitallogin.network.AppointmentDto
import com.coaxn.hospitallogin.ui.common.FullScreenError
import com.coaxn.hospitallogin.ui.common.FullScreenLoading
import com.coaxn.hospitallogin.ui.common.UiState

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

            LazyColumn(
                modifier = Modifier.fillMaxSize().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                item {
                    OutlinedTextField(name, { name = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                }
                item {
                    OutlinedTextField(mobile, { mobile = it }, label = { Text("Mobile number") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                }
                item {
                    OutlinedTextField(age, { age = it.filter(Char::isDigit) }, label = { Text("Age") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                }
                item {
                    OutlinedTextField(gender, { gender = it }, label = { Text("Gender") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                }
                if (saveError != null) {
                    item { Text(saveError ?: "", color = MaterialTheme.colorScheme.error) }
                }
                item {
                    Button(
                        onClick = { viewModel.save(patientId, name, mobile, age.toIntOrNull(), gender.ifBlank { null }) },
                        modifier = Modifier.fillMaxWidth(),
                    ) { Text("Save changes") }
                }

                item {
                    HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
                    Text("Appointment history", style = MaterialTheme.typography.titleMedium)
                }

                val appointments = s.data.appointments.orEmpty()
                if (appointments.isEmpty()) {
                    item { Text("No appointments yet.", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                } else {
                    items(appointments) { appt -> AppointmentHistoryRow(appt) }
                }
            }
        }
    }
}

@Composable
private fun AppointmentHistoryRow(appointment: AppointmentDto) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(
                "${appointment.date.take(10)} · ${appointment.startTime}",
                style = MaterialTheme.typography.titleSmall,
            )
            Text(
                "${appointment.doctor?.name ?: ""} · ${appointment.status}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
